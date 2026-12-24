import { apiFetch } from "../lib/api";
import React, { useEffect, useMemo, useState } from "react";
import AdminLayout from "../components/AdminLayout";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function scoreTone(score) {
  if (score >= 70) return "bg-emerald-50 text-emerald-700";
  if (score >= 40) return "bg-amber-50 text-amber-700";
  return "bg-gray-100 text-gray-600";
}

function AIJobAnalysis({ job }) {
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);

  const analyze = async () => {
    setBusy(true);
    setError("");
    try {
      const response = await apiFetch(`${API}/agent/job-analysis/${job.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirm_role_data_sharing: consent }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || `Analysis failed (HTTP ${response.status}).`);
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err.message || "Could not reach the AI analysis service.");
    } finally {
      setBusy(false);
    }
  };

  const sections = [
    ["Must-have", "must_have_requirements"],
    ["Preferred", "preferred_requirements"],
    ["Clarify with the hiring team", "clarifying_questions"],
    ["Structured interview focus", "structured_interview_focus"],
    ["Fairness checks", "fairness_checks"],
  ];

  return (
    <section className="rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-gray-400">Optional OpenAI analysis</p>
          <h2 className="mt-2 text-xl font-semibold">Turn the job description into a hiring brief</h2>
          <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">Separate explicit requirements from preferences, surface vague criteria, and plan a consistent interview. Candidate data is excluded.</p>
        </div>
        <button disabled={!consent || busy} onClick={analyze} className="shrink-0 rounded-lg bg-[#111315] px-4 py-2.5 text-sm text-white disabled:opacity-40">{busy ? "Analyzing role…" : analysis ? "Refresh AI analysis" : "Analyze job description"}</button>
      </div>
      <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl bg-[#f8f8f6] p-4 text-sm leading-6 text-gray-700">
        <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1" />
        <span>I agree to send this job’s title, skills, and description to OpenAI for analysis. No candidate name, application, or resume is sent. API usage may be billed separately from ChatGPT.</span>
      </label>
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
      {analysis && <div className="mt-5">
        <div className="rounded-xl border border-black/[0.06] p-4"><p className="text-[10px] uppercase tracking-wider text-gray-400">Role summary</p><p className="mt-2 text-sm leading-6 text-gray-700">{analysis.role_summary}</p></div>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {sections.map(([title, key]) => <div key={key} className="rounded-xl bg-[#f8f8f6] p-4"><h3 className="text-sm font-medium">{title}</h3>{analysis[key]?.length ? <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-5 text-gray-600">{analysis[key].map((item, index) => <li key={index}>{item}</li>)}</ul> : <p className="mt-2 text-sm text-gray-400">None identified.</p>}</div>)}
        </div>
        <p className="mt-4 text-xs text-gray-400">AI generated · verify every requirement against the original job description before using it.</p>
      </div>}
    </section>
  );
}

export default function AIAgent() {
  const [jobs, setJobs] = useState([]);
  const [jobId, setJobId] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [selected, setSelected] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [scorecard, setScorecard] = useState(null);
  const [kitBusy, setKitBusy] = useState(false);
  const [kitError, setKitError] = useState("");
  const [status, setStatus] = useState("loading");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    apiFetch(`${API}/health/ready`).then(async (health) => {
      if (!health.ok) {
        const healthData = await health.json().catch(() => ({}));
        setStatus("degraded");
        throw new Error(healthData.hint || "Backend is running, but the database is not ready. Check its password and schema.");
      }
      const response = await apiFetch(`${API}/jobs`);
      if (!response.ok) throw new Error("Could not load jobs.");
      const data = await response.json();
      setJobs(data);
      setStatus("online");
      const first = data.find((job) => job.status === "open") || data[0];
      if (first) setJobId(String(first.id));
    }).catch((err) => { setStatus((current) => current === "degraded" ? current : "offline"); setError(err.message || "Backend is unavailable."); });
  }, []);

  const runAnalysis = async () => {
    if (!jobId) return;
    setBusy(true); setError(""); setSelected(null); setQuestions([]);
    try {
      const response = await apiFetch(`${API}/agent/shortlist/${jobId}`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Analysis failed.");
      setAnalysis(data);
    } catch (err) { setError(err.message || "Could not analyze candidates."); }
    finally { setBusy(false); }
  };

  const generateInterviewKit = async () => {
    if (!selected || !jobId) return;
    setKitBusy(true);
    setKitError("");
    try {
      const response = await apiFetch(`${API}/agent/interview-kit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ job_id: Number(jobId), candidate_id: selected.id }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Could not create the interview kit.");
      setQuestions(data.questions || []);
      setScorecard(data.scorecard || null);
    } catch (err) {
      setKitError(err.message || "Could not reach the agent API.");
    } finally {
      setKitBusy(false);
    }
  };

  const shortlist = useMemo(() => {
    if (!analysis) return [];
    return analysis.shortlist.filter((candidate) => {
      const matchesQuery = `${candidate.name} ${(candidate.matched_skills || []).join(" ")}`.toLowerCase().includes(query.toLowerCase());
      const matchesFilter = filter === "all" || (filter === "resume" ? candidate.resume_available : candidate.score >= Number(filter));
      return matchesQuery && matchesFilter;
    });
  }, [analysis, query, filter]);

  const activeJob = jobs.find((job) => String(job.id) === String(jobId));
  const avgScore = analysis?.shortlist.length
    ? Math.round(analysis.shortlist.reduce((sum, person) => sum + person.score, 0) / analysis.shortlist.length)
    : 0;

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-gray-400">Recruiter copilot</p>
            <h1 className="text-3xl font-semibold mt-2">HireMind Agent</h1>
            <p className="text-sm text-gray-500 mt-2 max-w-2xl">Evidence-led resume matching, shortlist review, and role-specific interview planning. Every recommendation stays under recruiter control.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <select aria-label="Select job" value={jobId} onChange={(event) => { setJobId(event.target.value); setAnalysis(null); setSelected(null); }} className="min-w-56 rounded-lg border border-black/10 bg-white px-3 py-2.5 text-sm">
              <option value="">Choose a job</option>
              {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
            </select>
            <button onClick={runAnalysis} disabled={!jobId || busy} className="rounded-lg bg-[#111315] px-5 py-2.5 text-sm text-white disabled:opacity-50">{busy ? "Analyzing…" : analysis ? "Refresh analysis" : "Analyze candidates"}</button>
          </div>
        </div>

        {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">{error} {status === "offline" && "Start the FastAPI backend, then refresh this page."}</div>}

        <div className="rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className={`h-2.5 w-2.5 rounded-full ${status === "online" ? "bg-emerald-500" : status === "offline" ? "bg-rose-500" : status === "degraded" ? "bg-amber-500" : "bg-amber-400"}`} />
              <div><p className="text-sm font-medium">Agent engine {status === "online" ? "ready" : status === "offline" ? "offline" : status === "degraded" ? "database needs attention" : "connecting"}</p><p className="text-xs text-gray-500 mt-1">{analysis?.mode || "Checks API and PostgreSQL readiness before analysis"}</p></div>
            </div>
            <span className="rounded-full bg-blue-50 px-3 py-1.5 text-xs text-blue-700">Human review required</span>
          </div>
          {activeJob && <div className="mt-5 border-t border-black/[0.06] pt-4"><p className="text-[10px] uppercase tracking-wider text-gray-400">Role requirements</p><p className="mt-2 text-sm text-gray-700">{(activeJob.skills || "Skills not specified").split(",").map((skill) => skill.trim()).filter(Boolean).map((skill) => <span key={skill} className="mr-2 mb-2 inline-flex rounded-full bg-gray-100 px-2.5 py-1">{skill}</span>)}</p>{activeJob.description && <p className="mt-2 max-w-4xl text-sm leading-6 text-gray-500">{activeJob.description}</p>}</div>}
        </div>

        {activeJob && <AIJobAnalysis key={activeJob.id} job={activeJob} />}

        {analysis ? <>
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-5">
            {[["Candidates reviewed", analysis.candidate_count, "Active profiles in the talent pool"], ["Applicants for role", analysis.applicant_count, "Applied to this selected job"], ["Resumes available", analysis.resume_count, "Profiles with extracted resume text"], ["Average skill match", `${avgScore}%`, "Keyword evidence across this pool"], ["Role requirements", analysis.job.skills.length, "Skills checked for this job"]].map(([label, value, note]) => <div key={label} className="rounded-2xl border border-black/[0.06] bg-white p-5"><p className="text-xs text-gray-400">{label}</p><p className="mt-2 text-3xl font-semibold">{value}</p><p className="mt-1 text-xs text-gray-500">{note}</p></div>)}
          </div>

          <div className="overflow-hidden rounded-2xl border border-black/[0.06] bg-white">
            <div className="flex flex-col gap-4 border-b border-black/[0.06] px-5 py-5 md:flex-row md:items-center md:justify-between">
              <div><h2 className="font-medium">Candidate shortlist</h2><p className="mt-1 text-xs text-gray-500">Sorted by resume skill evidence. Scores are decision support, not hiring decisions.</p></div>
              <div className="flex flex-col gap-2 sm:flex-row"><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search candidate or skill" className="rounded-lg border border-black/10 px-3 py-2 text-sm"/><select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Filter candidates" className="rounded-lg border border-black/10 bg-white px-3 py-2 text-sm"><option value="all">All candidates</option><option value="resume">Resume available</option><option value="70">70%+ match</option><option value="40">40%+ match</option></select></div>
            </div>
            {shortlist.length ? <div className="overflow-x-auto"><table className="w-full min-w-[700px]"><thead><tr className="bg-[#fafaf8] text-left text-[10px] uppercase tracking-wider text-gray-400"><th className="px-5 py-3">Candidate</th><th className="px-5 py-3">Match</th><th className="px-5 py-3">Evidence found</th><th className="px-5 py-3">Gaps to verify</th><th className="px-5 py-3">Confidence</th><th className="px-5 py-3" /></tr></thead><tbody>{shortlist.map((person) => <tr key={person.id} className="border-t border-black/[0.05] align-top"><td className="px-5 py-4"><p className="text-sm font-medium">{person.name}</p><p className="mt-1 text-xs text-gray-400">{person.resume_available ? person.resume_filename || "Resume uploaded" : "No resume uploaded"}</p><p className="mt-1 text-[11px] text-gray-500">{person.is_applicant ? `Applied · ${person.application_status || "application received"}` : "Talent pool profile"}</p></td><td className="px-5 py-4"><span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${scoreTone(person.score)}`}>{person.score}%</span></td><td className="px-5 py-4"><div className="flex max-w-xs flex-wrap gap-1">{person.matched_skills.length ? person.matched_skills.map((skill) => <span key={skill} className="rounded bg-emerald-50 px-2 py-1 text-[11px] text-emerald-800">{skill}</span>) : <span className="text-xs text-gray-400">No keyword evidence</span>}</div></td><td className="px-5 py-4"><div className="flex max-w-xs flex-wrap gap-1">{person.missing_skills.length ? person.missing_skills.map((skill) => <span key={skill} className="rounded bg-amber-50 px-2 py-1 text-[11px] text-amber-800">{skill}</span>) : <span className="text-xs text-gray-400">None flagged</span>}</div></td><td className="px-5 py-4 text-xs text-gray-600">{person.confidence}</td><td className="px-5 py-4"><button onClick={() => { setSelected(person); setQuestions([]); setScorecard(null); setKitError(""); }} className="rounded-lg border border-black/10 px-3 py-2 text-xs hover:bg-gray-50">Review</button></td></tr>)}</tbody></table></div> : <div className="p-10 text-center text-sm text-gray-500">No candidates match these filters.</div>}
          </div>

          {selected && <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
            <section className="rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6"><div className="flex items-start justify-between gap-3"><div><p className="text-[10px] uppercase tracking-wider text-gray-400">Candidate evidence review</p><h2 className="mt-2 text-xl font-semibold">{selected.name}</h2><p className="mt-1 text-sm text-gray-500">{selected.review_note}</p></div><button onClick={() => setSelected(null)} aria-label="Close candidate review" className="rounded-lg px-2 py-1 text-gray-400 hover:bg-gray-100">✕</button></div><div className="mt-5 space-y-3">{selected.evidence.length ? selected.evidence.map((item, index) => <div key={`${item.skill}-${index}`} className="rounded-xl bg-[#f8f8f6] p-4"><span className="rounded bg-emerald-50 px-2 py-1 text-xs font-medium text-emerald-800">{item.skill}</span><p className="mt-3 text-sm leading-6 text-gray-600">“{item.excerpt}”</p></div>) : <p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-800">No resume evidence found. Request or upload a resume before making a fit assessment.</p>}</div></section>
            <section className="rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6">
              <p className="text-[10px] uppercase tracking-wider text-gray-400">Interview planning</p>
              <h2 className="mt-2 text-xl font-semibold">Structured interview kit</h2>
              <p className="mt-1 text-sm text-gray-500">Questions and consistent evidence-based score anchors for this role.</p>
              <button disabled={kitBusy} onClick={generateInterviewKit} className="mt-4 rounded-lg bg-[#111315] px-4 py-2.5 text-sm text-white disabled:opacity-50">{kitBusy ? "Preparing kit…" : "Generate interview kit"}</button>
              {kitError && <p role="alert" className="mt-3 text-sm text-rose-700">{kitError}</p>}
              {questions.length > 0 && <>
                <ol className="mt-5 space-y-3">{questions.map((item, index) => <li key={index} className="rounded-xl border border-black/[0.06] p-3"><span className="text-[10px] uppercase tracking-wider text-gray-400">{item.competency}</span><p className="mt-1 text-sm leading-6">{item.question}</p><p className="mt-2 text-xs leading-5 text-gray-500">Follow-up: {item.follow_up}</p></li>)}</ol>
                {scorecard && <div className="mt-5 rounded-xl bg-[#f8f8f6] p-4"><h3 className="text-sm font-medium">Scorecard anchors</h3><ul className="mt-3 space-y-2">{scorecard.scale.map((item) => <li key={item.score} className="text-xs leading-5 text-gray-600"><strong>{item.score} · {item.label}:</strong> {item.anchor}</li>)}</ul><p className="mt-3 text-xs text-gray-500">The interviewer scores each competency and makes the final decision.</p></div>}
              </>}
            </section>
          </div>}
        </> : <div className="rounded-2xl border border-dashed border-black/15 bg-white px-6 py-14 text-center"><p className="text-base font-medium">Ready to analyze a role</p><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-gray-500">Choose a job and run the agent. It will compare active candidate resumes to the role skills and show the supporting excerpts for recruiter review.</p></div>}

        <p className="px-1 text-xs leading-5 text-gray-400">Fairness note: this version evaluates only job-related skill keywords in resume text. Keyword matches can miss equivalent wording or context; review the cited evidence and make every hiring decision yourself.</p>
      </div>
    </AdminLayout>
  );
}

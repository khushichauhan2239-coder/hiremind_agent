import Head from "next/head";
import { useCallback, useEffect, useMemo, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { apiFetch } from "../lib/api";

const emptyForm = { title: "", skills: "", description: "", location: "", salary: "", experience_required: "", job_type: "Full-time" };

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadJobs = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await apiFetch("/admin/jobs");
      const data = await response.json().catch(() => []);
      if (!response.ok) throw new Error(data.detail || "Could not load jobs.");
      setJobs(Array.isArray(data) ? data : []);
    } catch (err) { setError(err.message || "Could not reach the API."); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { loadJobs(); }, [loadJobs]);

  const filtered = useMemo(() => jobs.filter((job) => `${job.title} ${job.skills} ${job.location}`.toLowerCase().includes(search.toLowerCase())), [jobs, search]);
  const openCount = jobs.filter((job) => job.status === "open").length;
  const totalApplications = jobs.reduce((count, job) => count + Number(job.application_count || 0), 0);

  const createJob = async (event) => {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await apiFetch("/admin/jobs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, experience_required: form.experience_required ? Number(form.experience_required) : null, status: "open" }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "Could not publish this job.");
      setForm(emptyForm); setShowForm(false); await loadJobs();
    } catch (err) { setError(err.message || "Could not reach the API."); }
    finally { setBusy(false); }
  };

  const updateStatus = async (job, status) => {
    try {
      const response = await apiFetch(`/admin/jobs/${job.id}/status?status=${status}`, { method: "PUT" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "Could not update job.");
      await loadJobs();
    } catch (err) { setError(err.message); }
  };

  return <AdminLayout title="Jobs"><Head><title>Jobs | HireMind</title></Head>
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[11px] font-semibold uppercase tracking-[.16em] text-blue-600">Hiring workspace</p><h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">Your open roles</h2><p className="mt-2 text-sm text-slate-500">Publish a role, track its applicants and keep each search moving.</p></div><button onClick={()=>setShowForm(!showForm)} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700">{showForm?"Close form":"＋ Create a role"}</button></div>
      {error&&<div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      <div className="grid gap-4 sm:grid-cols-3">{[["Total roles",jobs.length,"Across your workspace"],["Accepting applications",openCount,"Currently open"],["Applications received",totalApplications,"Across all roles"]].map(([label,value,note])=><div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[.02]"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p><p className="mt-1 text-[11px] text-slate-400">{note}</p></div>)}</div>
      {showForm&&<form onSubmit={createJob} className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:p-7"><div className="mb-5"><h3 className="text-lg font-semibold">Create a job posting</h3><p className="mt-1 text-xs text-slate-500">Use clear, job-related criteria candidates can understand.</p></div><div className="grid gap-4 md:grid-cols-2"><label className="text-xs font-semibold text-slate-700">Job title<input required value={form.title} onChange={(e)=>setForm({...form,title:e.target.value})} placeholder="e.g. Product Designer" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label><label className="text-xs font-semibold text-slate-700">Skills, comma separated<input required value={form.skills} onChange={(e)=>setForm({...form,skills:e.target.value})} placeholder="Figma, research, prototyping" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label><label className="text-xs font-semibold text-slate-700">Location<input value={form.location} onChange={(e)=>setForm({...form,location:e.target.value})} placeholder="Remote / city" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label><div className="grid grid-cols-2 gap-3"><label className="text-xs font-semibold text-slate-700">Job type<select value={form.job_type} onChange={(e)=>setForm({...form,job_type:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm font-normal"><option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option></select></label><label className="text-xs font-semibold text-slate-700">Experience (years)<input type="number" min="0" value={form.experience_required} onChange={(e)=>setForm({...form,experience_required:e.target.value})} className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 text-sm font-normal"/></label></div><label className="text-xs font-semibold text-slate-700">Salary range<input value={form.salary} onChange={(e)=>setForm({...form,salary:e.target.value})} placeholder="Optional" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal"/></label><label className="text-xs font-semibold text-slate-700 md:col-span-2">Role description<textarea required rows={5} value={form.description} onChange={(e)=>setForm({...form,description:e.target.value})} placeholder="Responsibilities, outcomes, and what success looks like…" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-normal leading-6 outline-none focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label></div><div className="mt-5 flex justify-end"><button disabled={busy} className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">{busy?"Publishing…":"Publish role"}</button></div></form>}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[.02]"><div className="flex flex-col gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center md:justify-between"><div><h3 className="font-semibold text-slate-800">Role pipeline</h3><p className="mt-1 text-xs text-slate-500">{filtered.length} {filtered.length===1?"role":"roles"} in view</p></div><div className="flex gap-2"><input value={search} onChange={(e)=>setSearch(e.target.value)} placeholder="Search roles or skills" className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-xs outline-none focus:border-blue-400 sm:w-64"/><button onClick={loadJobs} className="rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">Refresh</button></div></div>
        {loading?<div className="p-12 text-center text-sm text-slate-400">Loading roles…</div>:filtered.length===0?<div className="p-12 text-center"><p className="text-sm font-semibold text-slate-700">No roles here yet</p><p className="mt-1 text-xs text-slate-400">Create your first job posting to open the hiring pipeline.</p></div>:<div className="divide-y divide-slate-100">{filtered.map((job)=><article key={job.id} className="flex flex-col gap-5 p-5 transition hover:bg-slate-50/70 md:flex-row md:items-center md:justify-between md:p-6"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h4 className="text-base font-semibold text-slate-800">{job.title}</h4><span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize ${job.status==="open"?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{job.status}</span></div><p className="mt-2 line-clamp-2 max-w-3xl text-xs leading-5 text-slate-500">{job.description||"No description added."}</p><div className="mt-3 flex flex-wrap gap-2">{(job.skills||"").split(",").filter(Boolean).slice(0,5).map((skill)=><span key={skill} className="rounded-lg bg-[#f1f5fb] px-2.5 py-1 text-[10px] font-medium text-slate-600">{skill.trim()}</span>)}</div><p className="mt-3 text-[11px] text-slate-400">{job.location||"Location flexible"} · {job.job_type||"Role"} · {Number(job.application_count||0)} applicants</p></div><div className="flex shrink-0 items-center gap-2"><button onClick={()=>updateStatus(job,job.status==="open"?"closed":"open")} className="rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-600 hover:bg-white">{job.status==="open"?"Close role":"Reopen role"}</button><button onClick={()=>window.location.assign(`/applications?job=${job.id}`)} className="rounded-xl bg-[#14223b] px-4 py-2.5 text-xs font-semibold text-white hover:bg-slate-800">View applicants</button></div></article>)}</div>}
      </section>
    </div>
  </AdminLayout>;
}

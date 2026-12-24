import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { apiFetch } from "../lib/api";

export default function FindJobs() {
  const [jobs, setJobs] = useState([]), [applied, setApplied] = useState([]), [query, setQuery] = useState(""), [busy, setBusy] = useState(0), [notice, setNotice] = useState(""), [error, setError] = useState("");
  async function load() {
    const [jobRes, meRes] = await Promise.all([apiFetch("/jobs"), apiFetch("/auth/me")]);
    if (!jobRes.ok || !meRes.ok) throw new Error("Please sign in to browse roles.");
    const [allJobs, me] = await Promise.all([jobRes.json(), meRes.json()]);
    setJobs(allJobs.filter((j) => j.status === "open"));
    const apps = await apiFetch(`/applications/candidate/${me.user.id}`);
    if (apps.ok) setApplied((await apps.json()).map((a) => a.job_id));
  }
  useEffect(() => { load().catch((e) => setError(e.message)); }, []);
  async function apply(id) {
    setBusy(id); setError(""); setNotice("");
    try { const r = await apiFetch("/applications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ job_id: id }) }); const d = await r.json(); if (!r.ok) throw new Error(d.detail || "Could not submit application."); setApplied((v) => [...v, id]); setNotice(`Application sent for ${d.job_title}. You can follow updates in My applications.`); }
    catch (e) { setError(e.message); } finally { setBusy(0); }
  }
  const visible = jobs.filter((j) => `${j.title} ${j.skills} ${j.description || ""} ${j.location || ""}`.toLowerCase().includes(query.toLowerCase()));
  return <AdminLayout role="candidate" title="Explore roles"><Head><title>Explore roles | HireMind</title></Head><div className="space-y-6">
    <section className="rounded-3xl bg-gradient-to-br from-[#14223b] to-[#27528e] p-7 text-white md:p-9"><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-blue-200">Find your next opportunity</p><h2 className="mt-3 text-3xl font-semibold">Roles built around your next move.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">Explore open positions, review the skills teams need and apply with one click.</p><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search role, skills or location" className="mt-6 w-full max-w-xl rounded-xl border border-white/20 bg-white px-4 py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400" /></section>
    {notice&&<div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</div>}{error&&<div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>}
    <div className="flex items-center justify-between"><div><h3 className="text-lg font-semibold">Open positions</h3><p className="mt-1 text-xs text-slate-500">{visible.length} roles currently accepting applications</p></div><Link className="text-xs font-semibold text-blue-700" href="/my-applications">Track applications →</Link></div>
    {!visible.length?<div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">No matching open positions right now.</div>:<div className="grid gap-4 lg:grid-cols-2">{visible.map((j)=><article key={j.id} className="rounded-2xl border border-slate-200/80 bg-white p-6"><div className="flex items-start justify-between gap-3"><div><span className="rounded-lg bg-blue-50 px-2.5 py-1 text-[10px] font-semibold uppercase text-blue-700">{j.job_type||"Full time"}</span><h4 className="mt-4 text-lg font-semibold text-slate-900">{j.title}</h4><p className="mt-1 text-xs text-slate-500">{j.location||"Location flexible"} · {j.experience_required ? `${j.experience_required}+ years` : "Experience considered"}</p></div><span className="grid h-11 w-11 place-items-center rounded-xl bg-slate-100 text-xs font-bold text-slate-600">{(j.title||"HM").slice(0,2).toUpperCase()}</span></div><p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-600">{j.description||"Join the team and contribute your experience to meaningful work."}</p><p className="mt-4 text-xs text-slate-500"><span className="font-semibold text-slate-700">Skills:</span> {j.skills||"See role description"}</p><div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4"><span className="text-xs text-slate-500">{j.salary||"Compensation discussed"}</span><button disabled={busy===j.id||applied.includes(j.id)} onClick={()=>apply(j.id)} className="rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:bg-slate-300">{applied.includes(j.id)?"Applied":busy===j.id?"Sending…":"Apply now"}</button></div></article>)}</div>}
  </div></AdminLayout>;
}

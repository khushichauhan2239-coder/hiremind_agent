import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { apiFetch } from "../lib/api";

export default function Dashboard() {
  const [stats, setStats] = useState({ jobs: 0, applicants: 0, interviews: 0, open: 0 });
  const [recent, setRecent] = useState([]);
  const [name, setName] = useState("there");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([apiFetch("/auth/me"), apiFetch("/admin/jobs"), apiFetch("/admin/applications"), apiFetch("/admin/interviews")])
      .then(async ([userResponse, jobsResponse, appsResponse, interviewsResponse]) => {
        const payloads = await Promise.all([userResponse, jobsResponse, appsResponse, interviewsResponse].map((r) => r.json().catch(() => [])));
        if ([userResponse, jobsResponse, appsResponse, interviewsResponse].some((r) => !r.ok)) throw new Error("Some workspace data could not be loaded.");
        const [userData, jobs, apps, interviews] = payloads;
        if (!active) return;
        setName(userData.user?.email?.split("@")[0] || "there");
        setStats({ jobs: jobs.length, applicants: apps.length, interviews: interviews.filter((item)=>item.status==="scheduled").length, open: jobs.filter((item)=>item.status==="open").length });
        setRecent(apps.slice(0,5));
      }).catch((err) => active && setError(err.message));
    return () => { active = false; };
  }, []);

  return <AdminLayout title="Overview"><Head><title>Recruitment overview | HireMind</title></Head><div className="space-y-7">
    <section className="relative overflow-hidden rounded-3xl bg-[#14223b] p-6 text-white md:p-9"><div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"/><div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-blue-300">Your hiring workspace</p><h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Good to see you, {name}.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-300">A clear view of your roles, candidate pipeline and what needs attention today.</p></div><Link href="/jobs" className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-slate-900 transition hover:bg-blue-50">Create a job <span>→</span></Link></div></section>
    {error&&<div role="alert" className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">{error} Check the database and refresh.</div>}
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[["Active roles",stats.open,"Accepting applications","/jobs","01"],["Total roles",stats.jobs,"Across your workspace","/jobs","02"],["Applicants",stats.applicants,"All application stages","/applications","03"],["Upcoming interviews",stats.interviews,"Currently scheduled","/interviews","04"]].map(([label,value,note,href,mark])=><Link key={label} href={href} className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[.02] transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-slate-900/[.05]"><div className="flex items-start justify-between"><span className="text-xs font-medium text-slate-500">{label}</span><span className="text-[10px] font-semibold text-blue-500">{mark}</span></div><p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">{value}</p><p className="mt-1 text-[11px] text-slate-400">{note}</p></Link>)}</section>
    <section className="grid gap-5 xl:grid-cols-[1.3fr_.7fr]"><div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[.02]"><div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h3 className="text-sm font-semibold text-slate-800">Latest applications</h3><p className="mt-1 text-xs text-slate-400">Recent candidate activity across your roles</p></div><Link href="/applications" className="text-xs font-semibold text-blue-600 hover:text-blue-700">Open pipeline →</Link></div>{recent.length===0?<div className="p-10 text-center"><p className="text-sm font-medium text-slate-700">Your pipeline is ready</p><p className="mt-1 text-xs text-slate-400">Published roles and incoming applications will show here.</p></div>:<div className="divide-y divide-slate-100">{recent.map((application)=><Link key={application.id} href={`/applications?application=${application.id}`} className="flex items-center gap-3 p-4 transition hover:bg-slate-50"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-xs font-bold text-blue-700">{(application.candidate_name||"C").slice(0,1).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-700">{application.candidate_name}</p><p className="mt-1 truncate text-[10px] text-slate-400">{application.job_title}</p></div><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold capitalize text-slate-600">{application.status.replaceAll("_"," ")}</span></Link>)}</div>}</div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-900/[.02]"><p className="text-[10px] font-semibold uppercase tracking-[.15em] text-slate-400">Next steps</p><h3 className="mt-2 text-lg font-semibold tracking-tight text-slate-800">Keep the process moving</h3><div className="mt-5 space-y-2">{[["Publish a role","Set clear requirements for your next search.","/jobs","JB"],["Review applicants","See applications grouped by stage.","/applications","AP"],["Prepare interviews","Schedule and follow up in one place.","/interviews","IN"],["Open HireMind Agent","Review resume evidence and interview kits.","/ai-agent","AI"]].map(([title,desc,href,mark])=><Link key={href} href={href} className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 transition hover:border-blue-100 hover:bg-blue-50/50"><span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-[9px] font-bold text-slate-600">{mark}</span><span className="min-w-0 flex-1"><span className="block text-xs font-semibold text-slate-700">{title}</span><span className="mt-1 block text-[10px] leading-4 text-slate-400">{desc}</span></span><span className="text-slate-300">→</span></Link>)}</div></div></section>
  </div></AdminLayout>;
}

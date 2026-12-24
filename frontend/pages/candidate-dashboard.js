import Head from "next/head";
import Link from "next/link";
import { useEffect, useState } from "react";
import AdminLayout from "../components/AdminLayout";
import { apiFetch } from "../lib/api";

export default function CandidateDashboard() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [interviews, setInterviews] = useState([]);

  useEffect(() => {
    let active = true;
    apiFetch("/auth/me").then((r)=>r.json()).then(async ({user:current})=>{
      if(!active)return; setUser(current);
      const responses=await Promise.all([apiFetch("/candidate/profile"),apiFetch(`/applications/candidate/${current.id}`),apiFetch("/jobs"),apiFetch(`/interviews/candidate/${current.id}`)]);
      const data=await Promise.all(responses.map((r)=>r.ok?r.json():[]));
      if(active){setProfile(data[0]);setApplications(data[1]);setJobs(data[2].filter((job)=>job.status==="open").slice(0,3));setInterviews(data[3].filter((item)=>item.status==="scheduled"));}
    }).catch(()=>{});
    return()=>{active=false;};
  },[]);

  const nextStage=(status)=>({applied:"Application received",screening:"In review",shortlisted:"Shortlisted",interview_scheduled:"Interview scheduled",interviewed:"Interview complete",offer:"Offer stage",hired:"Hired",rejected:"Closed"}[status]||"In progress");
  const firstName=profile?.name?.split(" ")[0]||user?.email?.split("@")[0]||"there";
  const activeApplications=applications.filter((item)=>!(["rejected","hired"].includes(item.status))).length;
  const profileComplete=profile?([profile.name,profile.skills,profile.education,profile.experience,profile.location,profile.resume_filename].filter(Boolean).length/6)*100:0;

  return <AdminLayout role="candidate" title="My overview"><Head><title>Candidate overview | HireMind</title></Head><div className="space-y-6">
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#14223b] via-[#1b3154] to-[#27528e] p-6 text-white md:p-9"><div className="absolute -right-16 -top-28 h-80 w-80 rounded-full bg-blue-300/15 blur-3xl"/><div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-end"><div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-blue-200">Your career workspace</p><h1 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Welcome, {firstName}.</h1><p className="mt-2 max-w-xl text-sm leading-6 text-blue-100/80">Keep your profile fresh and follow every step of your applications in one place.</p></div><Link href="/find-jobs" className="inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-semibold text-slate-900 hover:bg-blue-50">Explore open roles <span>→</span></Link></div></section>
    <section className="grid gap-4 sm:grid-cols-3">{[["Active applications",activeApplications,"Follow your current applications"],["Upcoming interviews",interviews.length,"Scheduled with hiring teams"],["Profile strength",`${Math.round(profileComplete)}%`,profile?.resume_filename?"Resume added":"Add a resume to complete your profile"]].map(([label,value,note])=><div key={label} className="rounded-2xl border border-slate-200/80 bg-white p-5"><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p><p className="mt-1 text-[11px] text-slate-400">{note}</p></div>)}</section>
    <section className="grid gap-5 xl:grid-cols-[1.2fr_.8fr]"><div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white"><div className="flex items-center justify-between border-b border-slate-100 p-5"><div><h2 className="text-sm font-semibold text-slate-800">Application progress</h2><p className="mt-1 text-xs text-slate-400">Your latest hiring milestones</p></div><Link href="/my-applications" className="text-xs font-semibold text-blue-600">View all →</Link></div>{applications.length===0?<div className="p-10 text-center"><p className="text-sm font-semibold text-slate-700">Your next opportunity starts here</p><p className="mt-1 text-xs text-slate-400">Apply to a role to see updates and interview details.</p><Link href="/find-jobs" className="mt-4 inline-block rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white">Find a role</Link></div>:<div className="divide-y divide-slate-100">{applications.slice(0,5).map((app)=><Link key={app.id} href="/my-applications" className="flex items-center gap-3 p-4 hover:bg-slate-50"><span className="grid h-10 w-10 place-items-center rounded-xl bg-blue-50 text-[10px] font-bold text-blue-700">{(app.title||"J").slice(0,2).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold text-slate-700">{app.title}</p><p className="mt-1 text-[10px] text-slate-400">Applied {app.created_at?new Date(app.created_at).toLocaleDateString():""}</p></div><span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-[10px] font-semibold text-slate-600">{nextStage(app.status)}</span></Link>)}</div>}</div>
    <div className="space-y-5"><div className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-800">Profile checklist</h2><p className="mt-1 text-xs text-slate-400">Make your experience easy to review</p></div><span className="text-sm font-semibold text-blue-600">{Math.round(profileComplete)}%</span></div><div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-blue-600 transition-all" style={{width:`${profileComplete}%`}}/></div><Link href="/candidate-profile" className="mt-4 inline-block text-xs font-semibold text-blue-600">Update your profile →</Link></div>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-800">Open opportunities</h2><p className="mt-1 text-xs text-slate-400">Roles accepting applications</p></div><Link href="/find-jobs" className="text-[11px] font-semibold text-blue-600">Browse all</Link></div>{jobs.length===0?<p className="mt-5 text-xs text-slate-400">No open jobs are available at the moment.</p>:<div className="mt-4 space-y-2">{jobs.map((job)=><Link href="/find-jobs" key={job.id} className="block rounded-xl bg-slate-50 p-3 hover:bg-blue-50"><p className="text-xs font-semibold text-slate-700">{job.title}</p><p className="mt-1 text-[10px] text-slate-400">{job.location||"Flexible location"} · {job.job_type||"Role"}</p></Link>)}</div>}</div></div></section>
  </div></AdminLayout>;
}

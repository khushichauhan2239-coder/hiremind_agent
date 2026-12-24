import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { apiFetch } from "../lib/api";

const recruiterNav = [
  { label: "Overview", path: "/dashboard", mark: "OV" },
  { label: "Jobs", path: "/jobs", mark: "JB" },
  { label: "Applications", path: "/applications", mark: "AP" },
  { label: "Interviews", path: "/interviews", mark: "IN" },
  { label: "AI Agent", path: "/ai-agent", mark: "AI", section: "INTELLIGENCE" },
  { label: "Candidates", path: "/candidates", mark: "CA", section: "DIRECTORY" },
  { label: "Recruiters", path: "/recruiters", mark: "RC", adminOnly: true },
  { label: "Users", path: "/users", mark: "US", adminOnly: true },
  { label: "Reports", path: "/reports", mark: "RP", adminOnly: true },
];

const candidateNav = [
  { label: "My overview", path: "/candidate-dashboard", mark: "OV" },
  { label: "Explore roles", path: "/find-jobs", mark: "JB" },
  { label: "My applications", path: "/my-applications", mark: "AP" },
  { label: "Interviews", path: "/candidate-interviews", mark: "IN" },
  { label: "My profile", path: "/candidate-profile", mark: "PR" },
];

export default function AdminLayout({ children, role = "staff", title }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [backendReady, setBackendReady] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const candidateMode = role === "candidate";
  const pageTitle = title || router.pathname.split("/").filter(Boolean).pop()?.replace(/-/g, " ") || "Overview";
  const navigation = useMemo(
    () => (candidateMode ? candidateNav : recruiterNav.filter((item) => !item.adminOnly || user?.role === "admin")),
    [candidateMode, user?.role]
  );

  useEffect(() => {
    let active = true;
    apiFetch("/auth/me")
      .then(async (response) => {
        if (!response.ok) throw new Error("Please sign in to continue.");
        const payload = await response.json();
        const currentUser = payload.user;
        const roleOk = candidateMode
          ? currentUser.role === "candidate"
          : ["admin", "recruiter"].includes(currentUser.role);
        if (!roleOk) {
          router.replace(currentUser.role === "candidate" ? "/candidate-dashboard" : "/dashboard");
          return;
        }
        if (active) setUser(currentUser);
        apiFetch("/health/ready").then((health) => active && setBackendReady(health.ok)).catch(() => active && setBackendReady(false));
      })
      .catch(() => router.replace("/login"))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [candidateMode, router]);

  const logout = async () => {
    try { await apiFetch("/logout", { method: "POST" }); } catch { /* Clear the local view even if the API is offline. */ }
    router.replace("/login");
  };

  if (loading || !user) {
    return <div className="min-h-screen grid place-items-center bg-[#f7f6f2]"><div className="text-center"><div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-slate-200 border-t-[#7865f7]"/><p className="mt-4 text-sm text-slate-500">Opening your HireMind workspace…</p></div></div>;
  }

  const nav = (
    <>
      <div className="flex h-[76px] items-center gap-3 border-b border-white/10 px-6">
        <div className="grid h-10 w-10 place-items-center rounded-xl bg-[#7865f7] text-base font-bold text-white shadow-lg shadow-violet-950/30">H</div>
        <div><p className="text-[16px] font-semibold tracking-tight text-white">HireMind</p><p className="mt-0.5 text-[10px] uppercase tracking-[.2em] text-slate-400">Talent workspace</p></div>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-6">
        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-500">{candidateMode ? "My career" : "Recruitment"}</p>
        {navigation.map((item, index) => (
          <React.Fragment key={item.path}>
            {item.section && <p className="px-3 pb-2 pt-6 text-[10px] font-semibold uppercase tracking-[.16em] text-slate-500">{item.section}</p>}
            <button onClick={() => { router.push(item.path); setMenuOpen(false); }} className={`mb-1 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] transition ${router.pathname === item.path ? "bg-[#c7bfff] text-[#101426] shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>
              <span className={`grid h-7 w-7 place-items-center rounded-lg text-[9px] font-bold tracking-wide ${router.pathname === item.path ? "bg-white/60 text-[#5140ca]" : "bg-white/[.07] text-slate-400"}`}>{item.mark}</span>
              <span className="font-medium">{item.label}</span>
              {router.pathname === item.path && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#7865f7]"/>}
            </button>
          </React.Fragment>
        ))}
      </div>
      <div className="border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl bg-white/[.06] p-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 text-xs font-semibold text-white">{user.email?.slice(0, 1).toUpperCase()}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-xs font-medium text-white">{user.email}</p><p className="mt-1 text-[10px] capitalize text-slate-400">{user.role}</p></div>
          <span title={backendReady ? "Database connected" : "Database needs attention"} className={`h-2 w-2 rounded-full ${backendReady ? "bg-emerald-400" : "bg-amber-400"}`}/>
        </div>
        <button onClick={logout} className="mt-2 w-full rounded-xl px-3 py-2.5 text-left text-xs font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-200">Sign out</button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_52%_0%,#11152c_0%,#03040a_55%)] text-[#f4f2ff]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[252px] flex-col border-r border-white/[.06] bg-[#07070e] lg:flex">{nav}</aside>
      {menuOpen && <div className="fixed inset-0 z-50 lg:hidden"><button aria-label="Close menu" onClick={() => setMenuOpen(false)} className="absolute inset-0 bg-slate-950/50"/><aside className="absolute inset-y-0 left-0 flex w-[280px] flex-col border-r border-white/[.06] bg-[#07070e] shadow-2xl">{nav}</aside></div>}
      <main className="min-h-screen lg:pl-[252px]">
        <header className="sticky top-0 z-30 flex h-[64px] items-center justify-between border-b border-white/[.07] bg-[#05050c]/90 px-5 backdrop-blur-xl md:px-9">
          <div className="flex items-center gap-3"><button onClick={() => setMenuOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg border border-white/10 text-sm text-slate-300 lg:hidden" aria-label="Open navigation">☰</button><div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-slate-500">{candidateMode ? "Candidate portal" : "Hiring workspace"}</p><h1 className="mt-0.5 text-[15px] font-semibold capitalize text-slate-100">{pageTitle}</h1></div></div>
          <div className="flex items-center gap-3"><span className="hidden text-right sm:block"><span className="block text-xs font-medium text-slate-200">{candidateMode ? "Welcome back" : user.role === "admin" ? "Administrator" : "Recruiter"}</span><span className="mt-0.5 block text-[10px] text-slate-500">{user.email}</span></span><div className="grid h-9 w-9 place-items-center rounded-full bg-[#7865f7]/20 text-xs font-semibold text-[#c7bfff]">{user.email?.slice(0, 1).toUpperCase()}</div></div>
        </header>
        <section className="mx-auto max-w-[1500px] p-5 md:p-8 xl:p-10">{children}</section>
      </main>
    </div>
  );
}

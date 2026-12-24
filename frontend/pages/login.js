import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/router";
import { apiFetch } from "../lib/api";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault(); setError(""); setBusy(true);
    try {
      const response = await apiFetch("/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.detail || "Could not sign in.");
      await router.replace(data.user.role === "candidate" ? "/candidate-dashboard" : "/dashboard");
    } catch (err) { setError(err instanceof TypeError ? "Cannot reach HireMind. Start the backend and try again." : err.message); }
    finally { setBusy(false); }
  };

  return <><Head><title>Sign in | HireMind</title></Head><main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_.95fr]">
    <section className="relative hidden overflow-hidden bg-[#12213a] p-12 text-white lg:flex lg:flex-col lg:justify-between xl:p-16"><div className="absolute -right-40 top-12 h-[420px] w-[420px] rounded-full bg-blue-500/20 blur-3xl"/><div className="relative"><Link href="/" className="inline-flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white text-sm font-bold text-slate-900">H</span><span className="text-base font-semibold">HireMind</span></Link><div className="mt-32 max-w-xl"><p className="text-[11px] font-semibold uppercase tracking-[.2em] text-blue-300">Hiring workspace</p><h1 className="mt-5 text-5xl font-semibold leading-[1.08] tracking-[-.04em]">One thoughtful process, from first hello to final decision.</h1><p className="mt-6 max-w-lg text-sm leading-7 text-slate-300">Keep your hiring work organized, your interviews consistent and your candidate journey clear at every step.</p></div></div><p className="relative text-xs text-slate-400">© {new Date().getFullYear()} HireMind · Talent, thoughtfully</p><div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full border border-white/10"/><div className="absolute -bottom-20 -left-8 h-48 w-48 rounded-full border border-white/10"/></section>
    <section className="flex items-center justify-center px-5 py-12"><div className="w-full max-w-[420px]"><Link href="/" className="inline-flex items-center gap-3 lg:hidden"><span className="grid h-9 w-9 place-items-center rounded-xl bg-[#14223b] text-sm font-bold text-white">H</span><span className="font-semibold">HireMind</span></Link><div className="mt-10 lg:mt-0"><p className="text-[11px] font-semibold uppercase tracking-[.16em] text-blue-600">Welcome back</p><h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">Sign in to HireMind</h2><p className="mt-2 text-sm text-slate-500">Continue to your hiring or candidate workspace.</p></div>
      <form onSubmit={submit} className="mt-8 space-y-5"><label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">Work or account email</span><input autoComplete="email" type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@company.com" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label><label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">Password</span><input autoComplete="current-password" type="password" required value={password} onChange={(e)=>setPassword(e.target.value)} placeholder="Enter your password" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition placeholder:text-slate-300 focus:border-blue-400 focus:ring-4 focus:ring-blue-50"/></label>{error&&<div role="alert" className="rounded-xl border border-rose-100 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}<button disabled={busy} className="w-full rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 disabled:opacity-60">{busy?"Signing in…":"Sign in"}</button></form>
      <p className="mt-7 text-center text-sm text-slate-500">New to HireMind? <Link className="font-semibold text-blue-600 hover:text-blue-700" href="/register">Create an account</Link></p><Link href="/" className="mt-12 block text-center text-xs text-slate-400 hover:text-slate-600">← Back to HireMind</Link></div></section>
  </main></>;
}

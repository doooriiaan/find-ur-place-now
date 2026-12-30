"use client";

import Link from "next/link";
import { ArrowRight, Compass, LockKeyhole, Mail, UserRound } from "lucide-react";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { registerVisitor, setSession } from "@/lib/appStore";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [error, setError] = useState("");
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    try {
      const response = await fetch("/api/auth", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: "register", name, email, password }) });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.session) { setSession(data.session); router.push("/properties"); return; }
      if (response.status === 503 && data.databaseEnabled === false) {
        const user = registerVisitor(name, email, password);
        if (user) { router.push("/properties"); return; }
      }
      setError(data.error || "An account with this email already exists.");
    } catch {
      const user = registerVisitor(name, email, password);
      if (user) router.push("/properties");
      else setError("An account with this email already exists.");
    }
  };
  return <main className="auth-page"><div className="auth-art register-art"><div className="auth-art-content"><Link href="/" className="brand auth-brand"><span className="brand-mark"><Compass size={18} /></span><span>Find ur place <em>now</em></span></Link><div><p className="eyebrow light">VISITOR PORTAL</p><h1>Walk in<br /><em>before you arrive.</em></h1></div></div></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><p className="eyebrow">CREATE YOUR ACCOUNT</p><h2>Join the visitor portal</h2><p className="auth-subtitle">Save your access and explore the demo villa immediately.</p><label>Your name<span><UserRound size={16} /><input required value={name} onChange={event => setName(event.target.value)} placeholder="Your name" /></span></label><label>Email address<span><Mail size={16} /><input required type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></span></label><label>Password<span><LockKeyhole size={16} /><input required minLength={6} type="password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 6 characters" /></span></label>{error && <p className="form-error">{error}</p>}<button className="button primary full" type="submit">Create visitor account <ArrowRight size={16} /></button><p className="auth-switch">Already registered? <Link href="/login">Sign in</Link></p></form></div></main>;
}

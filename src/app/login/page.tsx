"use client";

import Link from "next/link";
import { ArrowRight, Compass, LockKeyhole, Mail, ShieldCheck, UserRound } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { authenticate, UserRole } from "@/lib/appStore";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<UserRole>("visitor");
  const [email, setEmail] = useState(role === "admin" ? "admin@findurplace.com" : "guest@findurplace.com");
  const [password, setPassword] = useState(role === "admin" ? "admin123" : "guest123");
  const [error, setError] = useState("");
  useEffect(() => { if (window.location.search.includes("role=admin")) switchRole("admin"); }, []);
  const submit = (event: FormEvent) => { event.preventDefault(); const session = authenticate(email, password, role); if (!session) { setError("Email, password or role is incorrect."); return; } router.push(role === "admin" ? "/admin" : "/properties"); };
  const switchRole = (next: UserRole) => { setRole(next); setError(""); setEmail(next === "admin" ? "admin@findurplace.com" : "guest@findurplace.com"); setPassword(next === "admin" ? "admin123" : "guest123"); };
  return <main className="auth-page"><div className="auth-art"><div className="auth-art-content"><Link href="/" className="brand auth-brand"><span className="brand-mark"><Compass size={18} /></span><span>Find ur place <em>now</em></span></Link><div><p className="eyebrow light">TWO SIMPLE PORTALS</p><h1>See the place<br /><em>before you book it.</em></h1><p className="auth-art-copy">Visitors explore connected rooms. Admins publish homes, configure reservation routes and manage the tour path.</p></div></div></div><div className="auth-form-wrap"><form className="auth-form" onSubmit={submit}><p className="eyebrow">ACCOUNT ACCESS</p><h2>Sign in</h2><p className="auth-subtitle">Choose the portal you want to enter.</p><div className="role-switch"><button type="button" className={role === "visitor" ? "active" : ""} onClick={() => switchRole("visitor")}><UserRound size={15} /> Visitor</button><button type="button" className={role === "admin" ? "active" : ""} onClick={() => switchRole("admin")}><ShieldCheck size={15} /> Admin</button></div><label>Email address<span><Mail size={16} /><input required type="email" value={email} onChange={event => setEmail(event.target.value)} /></span></label><label>Password<span><LockKeyhole size={16} /><input required type="password" value={password} onChange={event => setPassword(event.target.value)} /></span></label>{error && <p className="form-error">{error}</p>}<button className="button primary full" type="submit">Enter {role === "admin" ? "admin" : "visitor"} portal <ArrowRight size={16} /></button><div className="demo-credentials"><strong>Demo access</strong><span>{role === "admin" ? "admin@findurplace.com / admin123" : "guest@findurplace.com / guest123"}</span></div><p className="auth-switch">New visitor? <Link href="/register">Create an account</Link></p></form></div></main>;
}

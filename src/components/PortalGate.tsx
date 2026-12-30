"use client";

import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { getSession, Session, UserRole } from "@/lib/appStore";

export function PortalGate({ role, children }: { role: UserRole; children: ReactNode }) {
  const [session, setSession] = useState<Session | null | undefined>(undefined);
  useEffect(() => setSession(getSession()), []);
  if (session === undefined) return <div className="portal-loading">Loading secure portal…</div>;
  if (!session || session.role !== role) return <main className="portal-gate"><div className="portal-gate-card"><div className="portal-icon"><LockKeyhole size={22} /></div><p className="eyebrow">{role === "admin" ? "ADMIN PORTAL" : "VISITOR PORTAL"}</p><h1>Sign in to continue</h1><p>{role === "admin" ? "Only an administrator can manage listings and walkthrough scenes." : "Create a free visitor account to browse properties and start a 360° walkthrough."}</p><div className="portal-gate-actions"><Link className="button primary" href={`/login?role=${role}`}>Sign in</Link>{role === "visitor" && <Link className="button secondary" href="/register">Create visitor account</Link>}</div></div></main>;
  return <>{children}</>;
}

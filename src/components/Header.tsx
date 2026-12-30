"use client";

import Link from "next/link";
import { Compass, LogOut, Menu, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { clearSession, getSession, Session } from "@/lib/appStore";

export function Header() {
  const [session, setSession] = useState<Session | null>(null);
  useEffect(() => setSession(getSession()), []);
  const signOut = () => { clearSession(); setSession(null); window.location.href = "/"; };
  return <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Find ur place now home">
          <span className="brand-mark"><Compass size={18} strokeWidth={2.5} /></span>
          <span>Find ur place <em>now</em></span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation"><Link href="/properties">Explore stays</Link><Link href="/properties?tour=true">360° tours</Link><Link href="/admin"><ShieldCheck size={14} /> Admin portal</Link></nav>
        <div className="header-actions">{session ? <><span className="header-user"><UserRound size={15} /> {session.name}</span><button className="header-signout" onClick={signOut}><LogOut size={14} /> Sign out</button></> : <Link className="user-pill" href="/login"><UserRound size={16} /><span>Sign in</span></Link>}<button className="icon-button mobile-menu" aria-label="Open menu"><Menu size={20} /></button></div>
      </div>
    </header>;
}

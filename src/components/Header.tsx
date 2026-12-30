"use client";

import Link from "next/link";
import { Compass, LogOut, Menu, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { clearSession, getSession, Session } from "@/lib/appStore";

export function Header() {
  const [session, setSession] = useState<Session | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => setSession(getSession()), []);
  const signOut = () => { clearSession(); setSession(null); window.location.href = "/"; };
  return <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Find ur place now home">
          <span className="brand-mark"><Compass size={18} strokeWidth={2.5} /></span>
          <span>Find ur place <em>now</em></span>
        </Link>
      <nav className="desktop-nav" aria-label="Primary navigation"><Link href="/properties">Explore stays</Link><Link href="/properties?tour=true">360° tours</Link><Link href="/admin"><ShieldCheck size={14} /> Admin portal</Link></nav>
      <div className="header-actions">{session ? <><span className="header-user"><UserRound size={15} /> {session.name}</span><button className="header-signout" onClick={signOut}><LogOut size={14} /> Sign out</button></> : <Link className="user-pill" href="/login"><UserRound size={16} /><span>Sign in</span></Link>}<button className="icon-button mobile-menu" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}><Menu size={20} /></button></div>
      </div>
      {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation"><Link href="/properties" onClick={() => setMenuOpen(false)}>Explore stays</Link><Link href="/properties?tour=true" onClick={() => setMenuOpen(false)}>360° tours</Link><Link href="/admin" onClick={() => setMenuOpen(false)}><ShieldCheck size={14} /> Admin portal</Link>{session ? <button onClick={signOut}><LogOut size={14} /> Sign out</button> : <Link href="/login" onClick={() => setMenuOpen(false)}><UserRound size={14} /> Sign in</Link>}</nav>}
    </header>;
}

"use client";

import Link from "next/link";
import { Compass, LogOut, Menu, ScanLine, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { clearSession, getSession, Session } from "@/lib/appStore";
import { usePathname } from "next/navigation";

export function Header() {
  const [session, setSession] = useState<Session | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tourMode, setTourMode] = useState(false);
  const pathname = usePathname();
  useEffect(() => { setSession(getSession()); setTourMode(new URLSearchParams(window.location.search).get("tour") === "true"); }, []);
  const signOut = () => { clearSession(); setSession(null); window.location.href = "/"; };
  if (pathname.startsWith("/admin")) return null;
  const isTours = pathname.startsWith("/tour") || tourMode;
  return <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Find ur place now home">
          <span className="brand-mark"><Compass size={18} strokeWidth={2.5} /></span>
          <span>Find ur place <em>now</em></span>
        </Link>
      <nav className="desktop-nav user-nav" aria-label="Visitor navigation"><Link className={pathname === "/properties" && !isTours ? "active" : ""} href="/properties">Explore stays</Link><Link className={isTours ? "active" : ""} href="/properties?tour=true"><ScanLine size={14} /> 360° tours</Link><Link href="/login?role=admin"><ShieldCheck size={14} /> List your place</Link></nav>
      <div className="header-actions">{session ? <><Link className="header-user" href={session.role === "admin" ? "/admin" : "/properties"}><UserRound size={15} /> <span>{session.name}</span></Link><button className="header-signout" onClick={signOut}><LogOut size={14} /> Sign out</button></> : <Link className="user-pill" href="/login"><UserRound size={16} /><span>Sign in</span></Link>}<button className="icon-button mobile-menu" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}><Menu size={20} /></button></div>
      </div>
      {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation"><Link className={pathname === "/properties" && !isTours ? "active" : ""} href="/properties" onClick={() => setMenuOpen(false)}>Explore stays</Link><Link className={isTours ? "active" : ""} href="/properties?tour=true" onClick={() => setMenuOpen(false)}><ScanLine size={14} /> 360° tours</Link><Link href="/login?role=admin" onClick={() => setMenuOpen(false)}><ShieldCheck size={14} /> List your place</Link>{session ? <button onClick={signOut}><LogOut size={14} /> Sign out</button> : <Link href="/login" onClick={() => setMenuOpen(false)}><UserRound size={14} /> Sign in</Link>}</nav>}
    </header>;
}

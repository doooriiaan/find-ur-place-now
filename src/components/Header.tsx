"use client";

import Link from "next/link";
import { Compass, Heart, LogOut, Menu, ScanLine, ShieldCheck, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { clearSession, getSession, Session } from "@/lib/appStore";
import { usePathname } from "next/navigation";

export function Header() {
  const [session, setSession] = useState<Session | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tourMode, setTourMode] = useState(false);
  const [savedMode, setSavedMode] = useState(false);
  const pathname = usePathname();
  useEffect(() => { const params = new URLSearchParams(window.location.search); setSession(getSession()); setTourMode(params.get("tour") === "true"); setSavedMode(params.get("favorites") === "true"); }, []);
  const signOut = () => { clearSession(); setSession(null); window.location.href = "/"; };
  if (pathname.startsWith("/admin")) return null;
  const isTours = pathname.startsWith("/tour") || tourMode;
  const isSaved = savedMode;
  const isAdmin = session?.role === "admin";
  return <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Find ur place now home">
          <span className="brand-mark"><Compass size={18} strokeWidth={2.5} /></span>
          <span>Find ur place <em>now</em></span>
        </Link>
      <nav className="desktop-nav user-nav" aria-label="Visitor navigation"><Link className={pathname === "/properties" && !isTours && !isSaved ? "active" : ""} href="/properties">Explore stays</Link><Link className={isTours ? "active" : ""} href="/properties?tour=true"><ScanLine size={14} /> 360° tours</Link><Link className={isSaved ? "active" : ""} href="/properties?favorites=true"><Heart size={14} /> Saved places</Link>{isAdmin ? <Link className="nav-cta" href="/admin"><ShieldCheck size={14} /> Admin workspace <span>↗</span></Link> : <Link className="nav-cta" href="/login?role=admin"><ShieldCheck size={14} /> List your place <span>↗</span></Link>}</nav>
      <div className="header-actions">{session ? <><Link className="header-user" href={session.role === "admin" ? "/admin" : "/properties"}><UserRound size={15} /> <span>{session.name}</span></Link><button className="header-signout" onClick={signOut}><LogOut size={14} /> Sign out</button></> : <Link className="user-pill" href="/login"><UserRound size={16} /><span>Sign in</span></Link>}<button className="icon-button mobile-menu" onClick={() => setMenuOpen(value => !value)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}><Menu size={20} /></button></div>
      </div>
      {menuOpen && <nav className="mobile-nav" aria-label="Mobile navigation"><Link className={pathname === "/properties" && !isTours && !isSaved ? "active" : ""} href="/properties" onClick={() => setMenuOpen(false)}>Explore stays</Link><Link className={isTours ? "active" : ""} href="/properties?tour=true" onClick={() => setMenuOpen(false)}><ScanLine size={14} /> 360° tours</Link><Link className={isSaved ? "active" : ""} href="/properties?favorites=true" onClick={() => setMenuOpen(false)}><Heart size={14} /> Saved places</Link><Link href={isAdmin ? "/admin" : "/login?role=admin"} onClick={() => setMenuOpen(false)}><ShieldCheck size={14} /> {isAdmin ? "Admin workspace" : "List your place"}</Link>{session ? <button onClick={signOut}><LogOut size={14} /> Sign out</button> : <Link href="/login" onClick={() => setMenuOpen(false)}><UserRound size={14} /> Sign in</Link>}</nav>}
    </header>;
}

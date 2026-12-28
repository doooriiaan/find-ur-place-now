import Link from "next/link";
import { Compass, Heart, Menu, UserRound } from "lucide-react";

export function Header() {
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link href="/" className="brand" aria-label="Find ur place now home">
          <span className="brand-mark"><Compass size={18} strokeWidth={2.5} /></span>
          <span>Find ur place <em>now</em></span>
        </Link>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link href="/properties">Explore stays</Link>
          <Link href="/properties?tour=true">360° tours</Link>
          <Link href="/customer">Guest portal</Link>
          <Link href="/owner">List your place</Link>
        </nav>
        <div className="header-actions">
          <Link className="icon-button quiet" href="/favorites" aria-label="Favorites"><Heart size={18} /></Link>
          <Link className="user-pill" href="/login"><UserRound size={16} /><span>Sign in</span></Link>
          <button className="icon-button mobile-menu" aria-label="Open menu"><Menu size={20} /></button>
        </div>
      </div>
    </header>
  );
}

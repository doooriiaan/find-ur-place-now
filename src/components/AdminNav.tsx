"use client";

import Link from "next/link";
import { Building2, CalendarCheck2, ExternalLink, LayoutDashboard, Plus, ScanLine, type LucideIcon } from "lucide-react";
import { usePathname } from "next/navigation";

const links: { href: string; label: string; icon: LucideIcon; exact?: boolean; activePrefix?: string }[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/properties/new", label: "Add property", icon: Plus, activePrefix: "/admin/properties" },
  { href: "/admin/bookings", label: "Reservations", icon: CalendarCheck2 },
  { href: "/login?role=visitor", label: "Visitor preview", icon: ExternalLink }
];

export function AdminNav() {
  const pathname = usePathname();
  return <aside className="admin-sidebar-new">
    <Link href="/" className="brand"><span className="brand-mark">F</span><span>Find ur place <em>now</em></span></Link>
    <div className="admin-side-label">ADMIN WORKSPACE</div>
    <nav aria-label="Admin navigation">
      {links.map(({ href, label, icon: Icon, exact, activePrefix }) => <Link className={exact ? pathname === href ? "active" : "" : pathname.startsWith(activePrefix || href.split("?")[0]) ? "active" : ""} href={href} key={href}><Icon size={16} /> {label}</Link>)}
    </nav>
    <div className="admin-side-note"><ScanLine size={18} /><strong>360° tour rule</strong><small>Every scene needs a real 2:1 equirectangular panorama and a connected next-room hotspot.</small></div>
    <div className="admin-side-footer"><Building2 size={14} /><span>Manage your live inventory</span></div>
  </aside>;
}

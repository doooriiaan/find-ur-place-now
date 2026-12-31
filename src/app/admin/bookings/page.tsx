"use client";

import Link from "next/link";
import { CalendarCheck2, Check, Clock3, Mail, MessageCircle, Phone, X } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminNav } from "@/components/AdminNav";

type Booking = { id: string; propertyName?: string; name: string; email: string; phone: string; checkIn?: string; checkOut?: string; check_in?: string; check_out?: string; guests: number; total?: number; status: string };

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async () => {
    setRefreshing(true);
    const response = await fetch("/api/bookings", { cache: "no-store" });
    const data = await response.json().catch(() => ({}));
    setBookings(data.bookings || []);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, []);

  const update = async (id: string, status: "CONFIRMED" | "DECLINED") => {
    await fetch(`/api/bookings/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    await load();
  };

  return <main className="admin-page fresh-admin-page"><div className="admin-shell"><AdminNav /><section className="admin-main">
    <header className="admin-header-new"><div><span className="fresh-kicker dark">RESERVATION MANAGEMENT</span><h1>Reservation requests</h1><p>Review guest requests and keep every host response in one place.</p></div><button className="button secondary" onClick={load} disabled={refreshing}><CalendarCheck2 size={15} /> {refreshing ? "Refreshing…" : "Refresh"}</button></header>
    <div className="admin-list-header"><div><span className="fresh-kicker dark">INBOX</span><h2>Guest requests</h2></div><span>{loading ? "Loading…" : `${bookings.length} ${bookings.length === 1 ? "request" : "requests"}`}</span></div>
    {loading ? <div className="admin-loading-card"><span /><span /><span /></div> : bookings.length === 0 ? <div className="portal-empty"><CalendarCheck2 size={24} /><h3>No reservation requests yet</h3><p>Requests will appear here when a guest submits a booking form.</p><Link href="/properties" className="button secondary">Open visitor preview</Link></div> : <div className="booking-request-list">{bookings.map(booking => { const checkIn = booking.checkIn || booking.check_in || ""; const checkOut = booking.checkOut || booking.check_out || ""; return <article className="admin-property-row booking-request-card" key={booking.id}><div className="avatar large">{booking.name.split(" ").map(part => part[0]).slice(0, 2).join("")}</div><div className="admin-property-content"><div className="admin-property-title"><div><h3>{booking.name}</h3><p>{booking.propertyName || "Selected stay"}</p></div><span className={`admin-status ${booking.status === "PENDING" ? "pending" : ""}`}>{booking.status}</span></div><div className="admin-property-meta"><span><Clock3 size={14} /> {checkIn} → {checkOut}</span><span><CalendarCheck2 size={14} /> {booking.guests} guests</span><span><strong>€{booking.total || 0}</strong> estimated</span></div><div className="admin-property-actions"><a href={`mailto:${booking.email}`}><Mail size={14} /> Email</a><a href={`tel:${booking.phone}`}><Phone size={14} /> Call</a><a href={`https://wa.me/${booking.phone.replace(/\D/g, "")}`} target="_blank" rel="noreferrer"><MessageCircle size={14} /> WhatsApp</a>{booking.status === "PENDING" && <><button className="button primary" onClick={() => update(booking.id, "CONFIRMED")}><Check size={14} /> Accept</button><button className="button secondary" onClick={() => update(booking.id, "DECLINED")}><X size={14} /> Decline</button></>}</div></div></article>; })}</div>}
  </section></div></main>;
}

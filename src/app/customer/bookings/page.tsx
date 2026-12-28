"use client";

import Link from "next/link";
import { ArrowLeft, CalendarDays, CheckCircle2, Clock3, Compass, Search } from "lucide-react";
import { FormEvent, useState } from "react";

type Booking = { id: string; propertyName?: string; name: string; email: string; checkIn?: string; checkOut?: string; check_in?: string; check_out?: string; guests: number; total?: number; status: string };

export default function CustomerBookingsPage() {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [searched, setSearched] = useState(false);
  const search = async (event: FormEvent) => { event.preventDefault(); const response = await fetch(`/api/bookings?email=${encodeURIComponent(email)}`); const data = await response.json(); setBookings(data.bookings || []); setSearched(true); };
  return <main className="customer-requests-page"><header className="customer-requests-head"><Link href="/" className="brand"><span className="brand-mark"><Compass size={17} /></span><span>Find ur place <em>now</em></span></Link><Link href="/customer" className="text-link"><ArrowLeft size={15} /> Guest portal</Link></header><div className="customer-requests-wrap"><div className="customer-requests-intro"><p className="eyebrow">YOUR REQUESTS</p><h1>Keep your stay plans<br /><em>in one place.</em></h1><p>Enter the email you used when you sent a booking request. We&apos;ll show its current status.</p></div><form className="request-search" onSubmit={search}><label><Search size={16} /><input required type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></label><button className="button primary">Find requests</button></form>{searched && <div className="customer-request-results">{bookings.length ? bookings.map(booking => { const checkIn = booking.checkIn || booking.check_in || ""; const checkOut = booking.checkOut || booking.check_out || ""; return <article className="customer-request-card" key={booking.id}><div className="request-card-icon"><CheckCircle2 size={19} /></div><div><p className="eyebrow">{booking.status}</p><h2>{booking.propertyName || "Your selected stay"}</h2><p><CalendarDays size={14} /> {checkIn} → {checkOut} · {booking.guests} guests</p><small>Estimated total €{booking.total || 0}. The host will contact you using the details in your request.</small></div><span className={`request-pill ${booking.status.toLowerCase()}`}><Clock3 size={13} /> {booking.status}</span></article>; }) : <div className="empty-state"><h2>No requests found.</h2><p>Try the email address you used during checkout.</p><Link href="/customer" className="button secondary">Find a stay</Link></div>}</div>}<div className="request-help"><span>Need a new place?</span><Link href="/customer" className="text-link">Browse villas and cabins <ArrowLeft size={14} /></Link></div></div></main>;
}

"use client";

import { FormEvent, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, ExternalLink, MessageCircle, Send, UsersRound } from "lucide-react";
import { Property, ReservationMethod } from "@/lib/types";

export function BookingForm({ property }: { property: Property }) {
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState("2");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [method, setMethod] = useState<ReservationMethod>(property.primaryReservationMethod || property.reservationMethods[0] || "direct");
  const nights = useMemo(() => {
    if (!checkIn || !checkOut) return 0;
    const start = new Date(checkIn).getTime();
    const end = new Date(checkOut).getTime();
    return end > start ? Math.ceil((end - start) / 86400000) : 0;
  }, [checkIn, checkOut]);
  const total = nights * property.price;
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    const response = await fetch("/api/bookings", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ propertyId: property.id, name, email, phone, checkIn, checkOut, guests }) });
    setLoading(false);
    if (!response.ok) { setError("Please check your details and try again."); return; }
    setSent(true);
  };
  const whatsappText = encodeURIComponent(`Hi, I'd like to ask about ${property.name} from ${checkIn || "my dates"} to ${checkOut || "my dates"} for ${guests} guests.`);
  const methodLabels: Record<ReservationMethod, string> = { direct: "Direct request", whatsapp: "WhatsApp", airbnb: "Airbnb", booking: "Booking.com" };
  const methodIcons: Record<ReservationMethod, React.ReactNode> = { direct: <Send size={14} />, whatsapp: <MessageCircle size={14} />, airbnb: <ExternalLink size={14} />, booking: <ExternalLink size={14} /> };
  const externalUrl = method === "airbnb" ? property.airbnbUrl : method === "booking" ? property.bookingUrl : method === "whatsapp" ? `https://wa.me/${property.owner.whatsapp}?text=${whatsappText}` : undefined;
  return (
    <div className="booking-card">
      <div className="reservation-method-picker"><small>HOW WOULD YOU LIKE TO RESERVE?</small><div>{property.reservationMethods.map(item => <button className={method === item ? "active" : ""} type="button" key={item} onClick={() => setMethod(item)}>{methodIcons[item]}<span>{methodLabels[item]}</span></button>)}</div></div>
      {sent ? <div className="booking-success"><CheckCircle2 size={36} /><h3>Request received</h3><p>The host will reply shortly. We&apos;ve kept your dates and guest count with the request.</p><div className="booking-success-actions"><a className="button primary" href={`/customer/bookings?email=${encodeURIComponent(email)}`}>View my requests</a><button className="button secondary" onClick={() => setSent(false)}>Send another request</button></div></div> : method === "direct" ? <form onSubmit={submit}>
        <div className="booking-price"><strong>€{property.price}</strong> <span>night</span><span className="booking-rating"><span>★</span> {property.rating}</span></div>
        <div className="date-grid"><label><small>CHECK-IN</small><span><CalendarDays size={15} /><input required type="date" value={checkIn} onChange={event => setCheckIn(event.target.value)} /></span></label><label><small>CHECK-OUT</small><span><CalendarDays size={15} /><input required type="date" value={checkOut} onChange={event => setCheckOut(event.target.value)} /></span></label></div>
        <label className="guest-select"><small>GUESTS</small><span><UsersRound size={15} /><select value={guests} onChange={event => setGuests(event.target.value)}><option>1</option><option>2</option><option>4</option><option>6</option><option>8</option></select> guests</span></label>
        <div className="booking-contact-fields"><label><small>YOUR NAME</small><input required value={name} onChange={event => setName(event.target.value)} placeholder="Full name" /></label><label><small>EMAIL</small><input required type="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com" /></label><label><small>PHONE</small><input required value={phone} onChange={event => setPhone(event.target.value)} placeholder="+383 …" /></label></div>
        <button className="button primary full" disabled={loading || nights === 0}>{loading ? "Sending request…" : "Request to book"}</button>
        {error && <p className="booking-error">{error}</p>}
        {nights > 0 && <div className="price-breakdown"><span>€{property.price} × {nights} nights</span><strong>€{total}</strong><small>Taxes and fees are confirmed by the host.</small></div>}
        <a className="whatsapp-link" href={`https://wa.me/${property.owner.whatsapp}?text=${whatsappText}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> Ask on WhatsApp</a>
      </form> : <div className="external-reservation"><div className="external-reservation-icon">{methodIcons[method]}</div><h3>Continue with {methodLabels[method]}</h3><p>This property uses an external reservation route. Your dates and guest count can be included in the message when the host supports it.</p>{externalUrl ? <a className="button primary full" href={externalUrl} target="_blank" rel="noreferrer">Open {methodLabels[method]} <ExternalLink size={15} /></a> : <p className="booking-error">This method has not been configured yet.</p>}</div>}
    </div>
  );
}

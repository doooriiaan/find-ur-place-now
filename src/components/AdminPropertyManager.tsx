"use client";

import { useEffect, useState } from "react";
import { ExternalLink, LoaderCircle, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { ReservationMethod } from "@/lib/types";

type AdminProperty = { id: string; name: string; slug?: string; type: string; location: string; pricePerNight: number; ownerName: string; status: string; reservationMethods?: ReservationMethod[]; primaryReservationMethod?: ReservationMethod };
const labels: Record<ReservationMethod, string> = { direct: "Direct", whatsapp: "WhatsApp", airbnb: "Airbnb", booking: "Booking.com" };

export function AdminPropertyManager() {
  const [items, setItems] = useState<AdminProperty[]>([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState<string | null>(null);
  const load = async () => { setLoading(true); const response = await fetch("/api/properties", { cache: "no-store" }); const data = await response.json(); setItems(data.properties || []); setLoading(false); };
  useEffect(() => { load(); }, []);
  const remove = async (property: AdminProperty) => {
    if (!window.confirm(`Remove ${property.name} from the test catalog?`)) return;
    setRemoving(property.id);
    await fetch(`/api/properties/${property.id}`, { method: "DELETE" });
    setItems(current => current.filter(item => item.id !== property.id));
    setRemoving(null);
  };
  return <section className="dashboard-panel all-properties"><div className="panel-heading"><div><p className="eyebrow">PROPERTY CATALOG</p><h2>Manage places</h2><p className="catalog-caption">For this test build, keep one villa active while you validate the full 360° flow.</p></div><div className="catalog-actions"><button className="button secondary" onClick={load}><LoaderCircle size={14} className={loading ? "spin" : ""} /> Refresh</button><Link href="/admin/businesses/new" className="button primary"><Plus size={15} /> Add place</Link></div></div>{loading ? <div className="catalog-loading">Loading catalog…</div> : items.length === 0 ? <div className="catalog-empty"><Trash2 size={19} /><strong>No places are active.</strong><Link href="/admin/businesses/new" className="text-link">Add the test villa</Link></div> : <div className="property-admin-list">{items.map(property => <div className="property-admin-row" key={property.id}><div className="property-admin-icon">{property.type.slice(0, 1)}</div><div className="property-admin-info"><strong>{property.name}</strong><small>{property.type} · {property.location} · €{property.pricePerNight}/night</small><span className="method-chips">{(property.reservationMethods || []).map(method => <span className={method === property.primaryReservationMethod ? "primary-method" : ""} key={method}>{labels[method]}</span>)}</span></div><span className={`table-status ${property.status === "PUBLISHED" ? "published" : ""}`}>{property.status}</span><div className="property-admin-actions">{property.slug && <Link href={`/properties/${property.slug}`} aria-label={`Preview ${property.name}`}><ExternalLink size={15} /></Link>}<button onClick={() => remove(property)} disabled={removing === property.id} aria-label={`Remove ${property.name}`}><Trash2 size={15} /></button></div></div>)}</div>}</section>;
}

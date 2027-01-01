"use client";

import Link from "next/link";
import { ArrowUpRight, Building2, CalendarCheck2, MessageCircle, Pencil, Plus, ScanLine, Trash2, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { AdminNav } from "@/components/AdminNav";
import { getProperties, loadCatalogFromDatabase, Property, removeProperty } from "@/lib/appStore";

export function AdminPortal() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [databaseOnline, setDatabaseOnline] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    const result = await loadCatalogFromDatabase();
    setDatabaseOnline(result.databaseEnabled);
    setProperties(result.databaseEnabled ? result.properties : getProperties());
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const remove = async (property: Property) => {
    if (!window.confirm(`Remove ${property.name}?`)) return;
    if (databaseOnline) await fetch(`/api/catalog?id=${encodeURIComponent(property.id)}`, { method: "DELETE" });
    removeProperty(property.id);
    await load();
  };

  const totalScenes = properties.reduce((sum, property) => sum + property.tourScenes.length, 0);
  const whatsappCount = properties.filter(property => property.reservationMethod === "whatsapp").length;
  const airbnbCount = properties.filter(property => property.reservationMethod === "airbnb").length;
  const bookingCount = properties.filter(property => property.reservationMethod === "booking").length;

  return <main className="admin-page fresh-admin-page">
    <div className="admin-shell">
      <AdminNav />
      <section className="admin-main">
        <header className="admin-header-new">
          <div><span className="fresh-kicker dark">PLATFORM ADMIN</span><h1>Property workspace</h1><p>Add a place, choose how guests reserve it and map the path through the house.</p></div>
          <Link href="/admin/properties/new" className="button primary"><Plus size={16} /> Add property</Link>
        </header>
        <div className="admin-database-status"><span className={databaseOnline ? "online" : "offline"} /> {databaseOnline ? "PostgreSQL connected" : "Local preview mode · configure DATABASE_URL for persistence"}</div>
        <div className="admin-stats">
          <div><Building2 size={18} /><small>LISTINGS</small><strong>{loading ? "—" : properties.length}</strong><span>Managed properties</span></div>
          <div><ScanLine size={18} /><small>CONNECTED SCENES</small><strong>{loading ? "—" : totalScenes}</strong><span>Room-to-room nodes</span></div>
          <div><CalendarCheck2 size={18} /><small>RESERVATION ROUTES</small><strong>{loading ? "—" : `${whatsappCount} WhatsApp · ${airbnbCount} Airbnb`}</strong><span>{loading ? "Loading routes…" : `${bookingCount} Booking.com listings`}</span></div>
        </div>
        <div className="admin-list-header"><div><span className="fresh-kicker dark">YOUR INVENTORY</span><h2>Manage listings</h2></div><span>{loading ? "Loading…" : `${properties.length} ${properties.length === 1 ? "property" : "properties"}`}</span></div>
        <div className="admin-property-list">
          {loading ? <div className="admin-loading-card"><span /><span /><span /></div> : properties.length === 0 ? <div className="portal-empty"><h3>No properties yet</h3><Link href="/admin/properties/new" className="button primary">Create the first property</Link></div> : properties.map(property => <article className="admin-property-row" key={property.id}>
            <img src={property.images[0] || "/tours/house-living-room.jpg"} alt="" loading="lazy" />
            <div className="admin-property-content">
              <div className="admin-property-title"><div><h3>{property.name}</h3><p>{property.location} · {property.type}</p></div><span className="admin-status">PUBLISHED</span></div>
              <div className="admin-property-meta"><span><ScanLine size={14} /> {property.tourScenes.length} scenes</span><span><Users size={14} /> {property.guests} guests</span><span className={`route ${property.reservationMethod === "whatsapp" ? "whatsapp" : ""}`}>{property.reservationMethod === "whatsapp" ? <MessageCircle size={13} /> : property.reservationMethod === "booking" ? <CalendarCheck2 size={13} /> : <span className="airbnb-mark">A</span>} {property.reservationMethod === "whatsapp" ? "WhatsApp" : property.reservationMethod === "booking" ? "Booking.com" : "Airbnb"}</span></div>
              <div className="admin-property-actions"><Link href={`/properties/${property.slug}`}><ArrowUpRight size={14} /> Preview</Link><Link href={`/admin/properties/${property.id}/edit`}><Pencil size={14} /> Edit</Link><button onClick={() => remove(property)}><Trash2 size={14} /> Remove</button></div>
            </div>
          </article>)}
        </div>
      </section>
    </div>
  </main>;
}

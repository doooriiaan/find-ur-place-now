"use client";

import Link from "next/link";
import { ArrowRight, BedDouble, CalendarCheck2, Heart, MapPin, MessageCircle, ScanLine, SlidersHorizontal, Star, Users, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { getProperties, loadCatalogFromDatabase, Property } from "@/lib/appStore";

const FAVORITES_KEY = "find-ur-place-now:favorites";

export function VisitorProperties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [query, setQuery] = useState("");
  const [guestCount, setGuestCount] = useState(0);
  const [onlyTours, setOnlyTours] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [sort, setSort] = useState("recommended");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setQuery(params.get("location") || "");
    setGuestCount(Number(params.get("guests") || 0));
    setOnlyTours(params.get("tour") === "true");
    setFavoritesOnly(params.get("favorites") === "true");
    try { setFavoriteIds(JSON.parse(window.localStorage.getItem(FAVORITES_KEY) || "[]") as string[]); } catch { setFavoriteIds([]); }
    let mounted = true;
    loadCatalogFromDatabase().then(result => { if (!mounted) return; setProperties(result.databaseEnabled ? result.properties : getProperties()); setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const filtered = useMemo(() => {
    const result = properties.filter(property => {
      const matchesQuery = `${property.name} ${property.location} ${property.type}`.toLowerCase().includes(query.toLowerCase());
      return matchesQuery && (!guestCount || property.guests >= guestCount) && (!onlyTours || property.hasTour) && (!favoritesOnly || favoriteIds.includes(property.id));
    });
    return [...result].sort((a, b) => sort === "price-low" ? a.price - b.price : sort === "price-high" ? b.price - a.price : Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || b.rating - a.rating);
  }, [properties, query, guestCount, onlyTours, favoritesOnly, favoriteIds, sort]);

  const toggleFavorite = (id: string) => {
    const next = favoriteIds.includes(id) ? favoriteIds.filter(item => item !== id) : [...favoriteIds, id];
    setFavoriteIds(next);
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  };

  const clearFilters = () => {
    setQuery(""); setGuestCount(0); setOnlyTours(false); setFavoritesOnly(false); setSort("recommended");
    window.history.replaceState({}, "", "/properties");
  };

  return <main className="visitor-page">
    <section className="visitor-hero"><div><span className="fresh-kicker">VISITOR PORTAL</span><h1>Choose a place.<br /><em>Then step inside.</em></h1><p>Browse verified listings with a connected 360° path through the entire property.</p></div><div className="visitor-hero-stat"><ScanLine size={19} /><strong>{properties.length} live {properties.length === 1 ? "listing" : "listings"}</strong><small>Every property can carry its own room path and reservation route.</small></div></section>
    <section className="visitor-content">
      <div className="visitor-toolbar"><div><span className="fresh-kicker dark">AVAILABLE NOW</span><h2>Explore stays</h2><p className="visitor-result-count">{loading ? "Loading listings…" : `${filtered.length} ${filtered.length === 1 ? "place" : "places"} match your search`}</p></div><label className="visitor-search"><MapPin size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search location or property" aria-label="Search location or property" /></label></div>
      <div className="visitor-filter-row"><div className="visitor-filter-chips"><button className={onlyTours ? "active" : ""} onClick={() => setOnlyTours(value => !value)} type="button"><ScanLine size={14} /> 360° tours</button><button className={favoritesOnly ? "active" : ""} onClick={() => setFavoritesOnly(value => !value)} type="button"><Heart size={14} /> Saved places</button>{guestCount > 0 && <span className="visitor-filter-chip"><Users size={13} /> {guestCount}+ guests <button onClick={() => setGuestCount(0)} type="button" aria-label="Remove guest filter"><X size={12} /></button></span>}{(query || onlyTours || favoritesOnly || guestCount > 0) && <button className="clear-filter" onClick={clearFilters} type="button">Clear filters</button>}</div><label className="visitor-sort"><SlidersHorizontal size={14} /><span>Sort</span><select value={sort} onChange={event => setSort(event.target.value)} aria-label="Sort properties"><option value="recommended">Recommended</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option></select></label></div>
      {loading ? <div className="visitor-grid visitor-grid-skeleton">{[1, 2].map(item => <div className="visitor-card-skeleton" key={item}><div /><span /><span /><span /></div>)}</div> : filtered.length === 0 ? <div className="portal-empty"><h3>{favoritesOnly ? "No saved places yet" : "No listing found"}</h3><p>{favoritesOnly ? "Tap the heart on a place to keep it here for later." : "Try another location or remove a filter."}</p><button className="button secondary" onClick={clearFilters} type="button">Reset search</button></div> : <div className="visitor-grid">{filtered.map(property => { const isBooking = property.reservationMethod === "booking"; const isWhatsApp = property.reservationMethod === "whatsapp"; return <article className="visitor-card" key={property.id}><div className="visitor-card-image"><Link href={`/properties/${property.slug}`} className="visitor-card-image-link"><img src={property.images[0] || "/tours/house-living-room.jpg"} alt={property.name} loading="lazy" /><span><ScanLine size={14} /> {property.tourScenes.length} room tour</span></Link><button className={`visitor-favorite ${favoriteIds.includes(property.id) ? "saved" : ""}`} onClick={() => toggleFavorite(property.id)} type="button" aria-label={`${favoriteIds.includes(property.id) ? "Remove" : "Save"} ${property.name}`} aria-pressed={favoriteIds.includes(property.id)}><Heart size={17} fill={favoriteIds.includes(property.id) ? "currentColor" : "none"} /></button></div><div className="visitor-card-body"><div className="visitor-card-title"><div><h3>{property.name}</h3><p><MapPin size={13} /> {property.location}</p></div><span className="visitor-rating"><Star size={13} fill="currentColor" /> {property.rating}</span></div><p className="visitor-card-copy">{property.description}</p><div className="visitor-card-meta"><span><BedDouble size={14} /> {property.bedrooms} beds</span><span><Users size={14} /> {property.guests} guests</span><span className={`route ${isWhatsApp ? "whatsapp" : ""}`}>{isWhatsApp ? <MessageCircle size={13} /> : isBooking ? <CalendarCheck2 size={13} /> : <span className="airbnb-mark">A</span>} {isWhatsApp ? "WhatsApp" : isBooking ? "Booking.com" : "Airbnb"}</span></div><div className="visitor-card-actions"><Link href={`/properties/${property.slug}`} className="visitor-card-link">View property <ArrowRight size={15} /></Link><Link href={`/tour/${property.slug}`} className="visitor-tour-link"><ScanLine size={14} /> Walk in</Link></div></div></article>; })}</div>}
    </section>
  </main>;
}

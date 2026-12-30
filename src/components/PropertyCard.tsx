"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Heart, MapPin, ScanLine, Star } from "lucide-react";
import { Property } from "@/lib/types";
import { useEffect, useState } from "react";

export function PropertyCard({ property, featured = false }: { property: Property; featured?: boolean }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    const current = JSON.parse(window.localStorage.getItem("find-ur-place-now:favorites") || "[]") as string[];
    setSaved(current.includes(property.id));
  }, [property.id]);
  const toggleSaved = () => { setSaved(value => !value); if (typeof window !== "undefined") { const key = "find-ur-place-now:favorites"; const current = JSON.parse(window.localStorage.getItem(key) || "[]") as string[]; const next = current.includes(property.id) ? current.filter(id => id !== property.id) : [...current, property.id]; window.localStorage.setItem(key, JSON.stringify(next)); } };
  return (
    <article className={`property-card ${featured ? "featured-card" : ""}`}>
      <div className="property-image-wrap">
        <Image src={property.images[0]} alt={property.name} fill sizes="(max-width: 700px) 92vw, (max-width: 1100px) 45vw, 30vw" className="property-image" />
        <div className="image-topline"><span className="type-badge">{property.type}</span><button className={`save-button ${saved ? "saved" : ""}`} onClick={event => { event.preventDefault(); event.stopPropagation(); toggleSaved(); }} aria-label={`${saved ? "Remove" : "Save"} ${property.name}`} aria-pressed={saved}><Heart size={17} fill={saved ? "currentColor" : "none"} /></button></div>
        {property.hasTour && <span className="tour-badge"><ScanLine size={14} /> 360° tour</span>}
        <Link className="image-link" href={`/properties/${property.slug}`} aria-label={`Open ${property.name}`} />
      </div>
      <div className="property-card-content">
        <div className="property-title-row"><div><h3>{property.name}</h3><p className="location"><MapPin size={14} />{property.location}</p></div><span className="rating"><Star size={14} fill="currentColor" /> {property.rating}</span></div>
        <p className="card-description">{property.description}</p>
        <div className="property-card-bottom"><p><strong>€{property.price}</strong> <span>/ night</span></p><Link href={`/properties/${property.slug}`} className="arrow-link">View place <ArrowUpRight size={15} /></Link></div>
      </div>
    </article>
  );
}

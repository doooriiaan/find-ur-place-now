"use client";

import Link from "next/link";
import { ArrowLeft, ScanLine } from "lucide-react";
import { useEffect, useState } from "react";
import { getProperties, loadCatalogFromDatabase, Property } from "@/lib/appStore";
import { TourViewer } from "@/components/TourViewer";

export function VisitorTourPage({ slug }: { slug: string }) {
  const [property, setProperty] = useState<Property | null | undefined>(undefined);
  useEffect(() => { let mounted = true; loadCatalogFromDatabase(slug).then(result => { if (!mounted) return; setProperty((result.databaseEnabled ? result.properties[0] : getProperties().find(item => item.slug === slug)) || null); }); return () => { mounted = false; }; }, [slug]);
  if (property === undefined) return <div className="portal-loading">Loading 360° walkthrough…</div>;
  if (!property) return <main className="portal-empty"><h1>Tour not found</h1><Link href="/properties" className="button primary">Back to properties</Link></main>;
  return <main className="tour-page fresh-tour-page"><div className="tour-page-head"><Link href={`/properties/${property.slug}`}><ArrowLeft size={15} /> Back to property</Link><span><ScanLine size={15} /> {property.location}</span></div><TourViewer scenes={property.tourScenes} propertyName={property.name} /></main>;
}

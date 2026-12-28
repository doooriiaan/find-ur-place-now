import Link from "next/link";
import { ArrowLeft, ScanLine } from "lucide-react";
import { TourViewer } from "@/components/TourViewer";
import { getProperty } from "@/lib/data";

export default async function TourPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const property = getProperty(slug);
  if (!property) return <main className="not-found"><div><p className="eyebrow">404</p><h1>Tour not found.</h1><Link href="/properties" className="button primary">Explore stays</Link></div></main>;
  return <main className="tour-page"><div className="tour-page-head"><Link href={`/properties/${property.slug}`}><ArrowLeft size={15} /> Back to property</Link><span><ScanLine size={15} /> {property.location}</span></div><TourViewer scenes={property.tourScenes} propertyName={property.name} /></main>;
}

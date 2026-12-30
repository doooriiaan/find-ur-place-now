"use client";

import { useEffect, useState } from "react";
import { getProperties, loadCatalogFromDatabase, Property } from "@/lib/appStore";
import { AdminPropertyForm } from "@/components/AdminPropertyForm";

export function AdminEditProperty({ id }: { id: string }) {
  const [property, setProperty] = useState<Property | null | undefined>(undefined);
  useEffect(() => { let mounted = true; loadCatalogFromDatabase().then(result => { if (!mounted) return; setProperty((result.databaseEnabled ? result.properties.find(item => item.id === id) : getProperties().find(item => item.id === id)) || null); }); return () => { mounted = false; }; }, [id]);
  if (property === undefined) return <div className="portal-loading">Loading property editor…</div>;
  if (!property) return <main className="portal-empty"><h1>Property not found</h1></main>;
  return <AdminPropertyForm existing={property} />;
}

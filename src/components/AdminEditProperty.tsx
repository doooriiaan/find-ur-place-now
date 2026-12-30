"use client";

import { useEffect, useState } from "react";
import { getProperties, Property } from "@/lib/appStore";
import { AdminPropertyForm } from "@/components/AdminPropertyForm";

export function AdminEditProperty({ id }: { id: string }) {
  const [property, setProperty] = useState<Property | null | undefined>(undefined);
  useEffect(() => setProperty(getProperties().find(item => item.id === id) || null), [id]);
  if (property === undefined) return <div className="portal-loading">Loading property editor…</div>;
  if (!property) return <main className="portal-empty"><h1>Property not found</h1></main>;
  return <AdminPropertyForm existing={property} />;
}

import { PortalGate } from "@/components/PortalGate";
import { AdminEditProperty } from "@/components/AdminEditProperty";

export default async function EditPropertyPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <PortalGate role="admin"><AdminEditProperty id={id} /></PortalGate>; }

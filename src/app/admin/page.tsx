import { PortalGate } from "@/components/PortalGate";
import { AdminPortal } from "@/components/AdminPortal";

export default function AdminPage() { return <PortalGate role="admin"><AdminPortal /></PortalGate>; }

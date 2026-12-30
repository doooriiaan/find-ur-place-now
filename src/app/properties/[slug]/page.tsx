import { PortalGate } from "@/components/PortalGate";
import { VisitorPropertyDetail } from "@/components/VisitorPropertyDetail";

export default async function PropertyPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <PortalGate role="visitor"><VisitorPropertyDetail slug={slug} /></PortalGate>; }

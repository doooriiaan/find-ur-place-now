import { PortalGate } from "@/components/PortalGate";
import { VisitorTourPage } from "@/components/VisitorTourPage";

export default async function TourPage({ params }: { params: Promise<{ slug: string }> }) { const { slug } = await params; return <PortalGate role="visitor"><VisitorTourPage slug={slug} /></PortalGate>; }

"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Info, Map as MapIcon, Move3d, RotateCcw, ScanLine, ZoomIn, ZoomOut } from "lucide-react";
import { TourScene } from "@/lib/types";

type Runtime = { scene: any; view: any; initial: { yaw: number; pitch: number; fov: number } };

export function TourViewer({ scenes, propertyName }: { scenes: TourScene[]; propertyName: string }) {
  const [activeId, setActiveId] = useState(scenes[0]?.id); const [zoom, setZoom] = useState(1); const [showMap, setShowMap] = useState(true); const [transitioning, setTransitioning] = useState(false); const [ready, setReady] = useState(false);
  const mountRef = useRef<HTMLDivElement>(null); const viewerRef = useRef<any>(null); const runtimes = useRef(new Map<string, Runtime>()); const timer = useRef<number | null>(null);
  const active = scenes.find(scene => scene.id === activeId) || scenes[0];
  useEffect(() => {
    let disposed = false;
    const build = async () => {
      if (!mountRef.current || viewerRef.current) return;
      const module = await import("marzipano"); if (disposed || !mountRef.current) return;
      const Marzipano = (module as any).default || module; const viewer = new Marzipano.Viewer(mountRef.current, { controls: { mouseViewMode: "drag" } }); viewerRef.current = viewer;
      scenes.forEach(scene => { if (!scene.hasPanorama || !scene.imageUrl) return; const source = Marzipano.ImageUrlSource.fromString(scene.imageUrl); const geometry = new Marzipano.EquirectGeometry([{ width: 1920 }]); const initial = { yaw: scene.initialYaw || 0, pitch: 0, fov: Math.PI / 2 }; const limiter = Marzipano.RectilinearView.limit.traditional(1920, 100 * Math.PI / 180, 120 * Math.PI / 180); const runtime: Runtime = { scene: viewer.createScene({ source, geometry, view: new Marzipano.RectilinearView(initial, limiter), pinFirstLevel: true }), view: null, initial }; runtime.view = runtime.scene.view(); runtimes.current.set(scene.id, runtime); });
      if (!disposed) { runtimes.current.get(active?.id)?.scene.switchTo(); setReady(true); }
    };
    build().catch(() => undefined);
    return () => { disposed = true; if (timer.current) window.clearTimeout(timer.current); runtimes.current.clear(); viewerRef.current?.destroy?.(); viewerRef.current = null; if (mountRef.current) mountRef.current.innerHTML = ""; };
  }, [scenes]);
  useEffect(() => { const runtime = active ? runtimes.current.get(active.id) : undefined; if (!runtime) return; runtime.view.setParameters(runtime.initial); runtime.scene.switchTo({ transitionDuration: 550 }); }, [activeId, active]);
  useEffect(() => { const runtime = active ? runtimes.current.get(active.id) : undefined; if (!runtime) return; runtime.view.setFov(runtime.initial.fov / zoom); }, [activeId, active, zoom]);
  useEffect(() => { const onKey = (event: KeyboardEvent) => { if (event.key === "ArrowLeft") turn(-1); if (event.key === "ArrowRight") turn(1); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [activeId]);
  const turn = (direction: -1 | 1) => { const runtime = active ? runtimes.current.get(active.id) : undefined; runtime?.view.offsetYaw(direction * Math.PI / 4); };
  const selectScene = (id: string) => { if (id === activeId) return; setTransitioning(true); setActiveId(id); setZoom(1); if (timer.current) window.clearTimeout(timer.current); timer.current = window.setTimeout(() => setTransitioning(false), 650); };
  const reset = () => { const runtime = active ? runtimes.current.get(active.id) : undefined; setZoom(1); if (runtime) runtime.view.setParameters(runtime.initial); };
  if (!active) return null;
  return <section className="tour-shell fresh-tour-shell"><div className="tour-stage fresh-tour-stage"><div ref={mountRef} className="marzipano-mount" aria-label={`${active.name} 360 panorama`} />{!ready && <div className="tour-loading"><ScanLine size={19} /> Loading the real 360° scene…</div>}<div className="tour-vignette" />{transitioning && <div className="tour-transition"><Move3d size={16} /> Walking to <strong>{active.name}</strong></div>}<div className="tour-topbar"><div><span className="tour-kicker"><Move3d size={14} /> ROOM-TO-ROOM WALKTHROUGH</span><h1>{propertyName}</h1></div><div className="tour-tools"><button onClick={() => setShowMap(value => !value)} aria-label="Toggle room map"><MapIcon size={17} /></button><button onClick={() => document.documentElement.requestFullscreen?.()} aria-label="Fullscreen"><Expand size={17} /></button><button onClick={reset} aria-label="Reset view"><RotateCcw size={17} /></button></div></div><div className="tour-scene-label"><span>AREA {String(active.sortOrder + 1).padStart(2, "0")} / {scenes.length}</span><strong>{active.name}</strong><small>Drag to look around · arrows turn 45°</small></div><div className="tour-controls fresh-tour-controls"><button onClick={() => turn(-1)} aria-label="Look left" title="Look left"><ChevronLeft size={22} /></button><button onClick={() => setZoom(value => Math.max(1, value - 0.15))} aria-label="Zoom out"><ZoomOut size={17} /></button><span className="zoom-label">{Math.round(zoom * 100)}%</span><button onClick={() => setZoom(value => Math.min(2.5, value + 0.15))} aria-label="Zoom in"><ZoomIn size={17} /></button><button onClick={() => turn(1)} aria-label="Look right" title="Look right"><ChevronRight size={22} /></button></div>{active.hotspots.map(hotspot => <button className="tour-hotspot" key={hotspot.id} onClick={() => selectScene(hotspot.destinationId)}><span className="hotspot-pulse" /><span>{hotspot.label}</span></button>)}</div>{showMap && <aside className="scene-map fresh-scene-map"><div className="scene-map-head"><div><span className="eyebrow">WALK PATH</span><h3>Move through the house</h3></div><Info size={17} /></div><div className="scene-list">{scenes.map(scene => <button className={`scene-list-item ${scene.id === active.id ? "active" : ""}`} onClick={() => selectScene(scene.id)} key={scene.id}><span className="scene-number">{String(scene.sortOrder + 1).padStart(2, "0")}</span><span><strong>{scene.name}</strong><small>{scene.id === active.id ? "You are here" : "Enter this area"}</small></span><span className="scene-dot ready" /></button>)}</div><div className="fresh-tour-instruction"><ScanLine size={15} /><span><b>This is a real 360° panorama</b>Use the left/right controls repeatedly to turn all the way around. Choose a room to walk there.</span></div></aside>}</section>;
}

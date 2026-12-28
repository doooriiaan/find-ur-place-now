"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Info, Map, MousePointer2, Move3d, RotateCcw, ScanLine, ZoomIn, ZoomOut } from "lucide-react";
import { TourScene } from "@/lib/types";

export function TourViewer({ scenes, propertyName }: { scenes: TourScene[]; propertyName: string }) {
  const [activeId, setActiveId] = useState(scenes[0]?.id);
  const [yaw, setYaw] = useState(0);
  const [pitch, setPitch] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const dragStart = useRef({ x: 0, y: 0, yaw: 0, pitch: 0 });
  const marzipanoMountRef = useRef<HTMLDivElement>(null);
  const marzipanoViewRef = useRef<any>(null);
  const active = scenes.find(scene => scene.id === activeId) || scenes[0];

  useEffect(() => {
    const stop = () => setDragging(false);
    window.addEventListener("pointerup", stop);
    return () => window.removeEventListener("pointerup", stop);
  }, []);

  useEffect(() => {
    let disposed = false;
    async function mountMarzipano() {
      if (!active?.hasPanorama || !active.imageUrl || !marzipanoMountRef.current) return;
      const module = await import("marzipano");
      if (disposed || !marzipanoMountRef.current) return;
      const Marzipano = (module as any).default || module;
      marzipanoMountRef.current.innerHTML = "";
      const viewer = new Marzipano.Viewer(marzipanoMountRef.current);
      const source = active.sourceType === "cubemap"
        ? Marzipano.ImageUrlSource.fromString(active.imageUrl, { cubeMapPreviewUrl: active.previewUrl })
        : Marzipano.ImageUrlSource.fromString(active.imageUrl);
      const geometry = active.sourceType === "cubemap"
        ? new Marzipano.CubeGeometry(active.levels || [{ tileSize: 512, size: 4096 }])
        : new Marzipano.EquirectGeometry([{ width: 4096 }]);
      const limiter = Marzipano.RectilinearView.limit.traditional(1024, 120 * Math.PI / 180);
      const view = new Marzipano.RectilinearView({ yaw: active.sortOrder === 0 ? 0 : 0.2, pitch: 0, fov: 90 * Math.PI / 180 }, limiter);
      marzipanoViewRef.current = view;
      viewer.createScene({ source, geometry, view }).switchTo({ transitionDuration: 450 });
    }
    mountMarzipano().catch(() => undefined);
    return () => { disposed = true; marzipanoViewRef.current = null; if (marzipanoMountRef.current) marzipanoMountRef.current.innerHTML = ""; };
  }, [active]);

  useEffect(() => {
    if (marzipanoViewRef.current && active?.hasPanorama) marzipanoViewRef.current.setFov((90 / zoom) * Math.PI / 180);
  }, [zoom, active]);

  const selectScene = (sceneId: string) => {
    if (sceneId === activeId) return;
    setTransitioning(true);
    setActiveId(sceneId);
    setYaw(0);
    setPitch(0);
    setZoom(1);
    window.setTimeout(() => setTransitioning(false), 500);
  };
  const previous = () => {
    const index = scenes.findIndex(scene => scene.id === activeId);
    selectScene(scenes[Math.max(0, index - 1)].id);
  };
  const next = () => {
    const index = scenes.findIndex(scene => scene.id === activeId);
    selectScene(scenes[Math.min(scenes.length - 1, index + 1)].id);
  };
  const fullscreen = () => document.documentElement.requestFullscreen?.();
  const panoramaStyle = active?.imageUrl && !active.hasPanorama ? { backgroundImage: `url(${active.imageUrl})`, backgroundPosition: `${50 + yaw / 4}% ${50 - pitch / 3}%`, backgroundSize: `${100 * zoom}% auto` } : undefined;

  if (!active) return null;
  return (
    <section className="tour-shell">
      <div className="tour-stage" style={panoramaStyle} onPointerDown={active.hasPanorama ? undefined : event => { setDragging(true); dragStart.current = { x: event.clientX, y: event.clientY, yaw, pitch }; event.currentTarget.setPointerCapture(event.pointerId); }} onPointerMove={active.hasPanorama ? undefined : event => { if (!dragging) return; setYaw(Math.max(-180, Math.min(180, dragStart.current.yaw + (event.clientX - dragStart.current.x) * 0.45))); setPitch(Math.max(-35, Math.min(35, dragStart.current.pitch + (event.clientY - dragStart.current.y) * 0.3))); }}>
        <div ref={marzipanoMountRef} className="marzipano-mount" aria-label={`${active.name} 360 degree panorama`} />
        {!active.hasPanorama && <div className="tour-empty-state"><div className="tour-empty-icon"><ScanLine size={22} /></div><p className="eyebrow">Scene ready for upload</p><h2>{active.name}</h2><p>This scene is mapped into the tour, but it does not have a genuine equirectangular panorama yet. Upload a 2:1 360° image from the owner dashboard to activate the immersive view.</p><button className="button secondary" onClick={() => selectScene(active.id)}>Keep exploring scenes</button></div>}
        <div className="tour-vignette" />
        {transitioning && <div className="tour-transition"><ScanLine size={18} /><span>Entering {scenes.find(scene => scene.id === activeId)?.name}</span></div>}
        <div className="tour-topbar"><div><span className="tour-kicker"><Move3d size={14} /> IMMERSIVE TOUR</span><h1>{propertyName}</h1></div><div className="tour-tools"><button onClick={() => setShowMap(value => !value)} aria-label="Toggle scene map"><Map size={17} /></button><button onClick={fullscreen} aria-label="Fullscreen"><Expand size={17} /></button><button onClick={() => { setYaw(0); setPitch(0); setZoom(1); }} aria-label="Reset view"><RotateCcw size={17} /></button></div></div>
        <div className="tour-scene-label"><span>SCENE {String(active.sortOrder + 1).padStart(2, "0")}</span><strong>{active.name}</strong></div>
        {active.demoPanorama && <div className="tour-asset-note">Demo 360° asset · replace with host panorama</div>}
        <div className="tour-controls"><button onClick={previous} disabled={active.sortOrder === 0} aria-label="Previous scene"><ChevronLeft size={20} /></button><button onClick={() => setZoom(value => Math.max(1, value - 0.15))} aria-label="Zoom out"><ZoomOut size={18} /></button><span className="zoom-label">{Math.round(zoom * 100)}%</span><button onClick={() => setZoom(value => Math.min(2.5, value + 0.15))} aria-label="Zoom in"><ZoomIn size={18} /></button><button onClick={next} disabled={active.sortOrder === scenes.length - 1} aria-label="Next scene"><ChevronRight size={20} /></button></div>
        <div className="drag-hint"><MousePointer2 size={15} /> Drag to look around</div>
        {active.hotspots.map(hotspot => <button className="tour-hotspot" key={hotspot.id} style={{ left: `${50 + hotspot.yaw * 35}%`, top: `${50 + hotspot.pitch * 25}%` }} onClick={() => selectScene(hotspot.destinationId)}><span className="hotspot-pulse" /><span>{hotspot.label}</span></button>)}
      </div>
      {showMap && <aside className="scene-map"><div className="scene-map-head"><div><span className="eyebrow">FLOOR PATH</span><h3>Walk through the house</h3></div><Info size={17} /></div><div className="scene-list">{scenes.map(scene => <button className={`scene-list-item ${scene.id === active.id ? "active" : ""}`} onClick={() => selectScene(scene.id)} key={scene.id}><span className="scene-number">{String(scene.sortOrder + 1).padStart(2, "0")}</span><span><strong>{scene.name}</strong><small>{scene.hasPanorama ? "360° panorama" : "Upload needed"}</small></span><span className={`scene-dot ${scene.hasPanorama ? "ready" : "pending"}`} /></button>)}</div><p className="scene-map-note">Connected hotspots are preserved for every scene. Uploading panoramas keeps their navigation graph intact.</p></aside>}
    </section>
  );
}

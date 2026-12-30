"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, Info, Map as MapIcon, Move3d, RotateCcw, ScanLine, ZoomIn, ZoomOut } from "lucide-react";
import { TourScene } from "@/lib/types";

type SceneRuntime = { scene: any; view: any; initialView: { yaw: number; pitch: number; fov: number } };

export function TourViewer({ scenes, propertyName }: { scenes: TourScene[]; propertyName: string }) {
  const [activeId, setActiveId] = useState(scenes[0]?.id);
  const [zoom, setZoom] = useState(1);
  const [transitioning, setTransitioning] = useState(false);
  const [showMap, setShowMap] = useState(true);
  const mountRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);
  const runtimeRef = useRef<Map<string, SceneRuntime>>(new Map<string, SceneRuntime>());
  const transitionTimerRef = useRef<number | null>(null);
  const active = scenes.find(scene => scene.id === activeId) || scenes[0];

  useEffect(() => {
    let disposed = false;
    async function createViewer() {
      if (!mountRef.current || viewerRef.current || !scenes.length) return;
      const module = await import("marzipano");
      if (disposed || !mountRef.current) return;
      const Marzipano = (module as any).default || module;
      const viewer = new Marzipano.Viewer(mountRef.current, { controls: { mouseViewMode: "drag" } });
      viewerRef.current = viewer;
      for (const scene of scenes) {
        if (!scene.hasPanorama || !scene.imageUrl) continue;
        const source = scene.sourceType === "cubemap" ? Marzipano.ImageUrlSource.fromString(scene.imageUrl, { cubeMapPreviewUrl: scene.previewUrl }) : Marzipano.ImageUrlSource.fromString(scene.imageUrl);
        const geometry = scene.sourceType === "cubemap" ? new Marzipano.CubeGeometry(scene.levels || [{ tileSize: 512, size: 4096 }]) : new Marzipano.EquirectGeometry([{ width: 1920 }]);
        const initialView = { yaw: scene.initialYaw ?? 0, pitch: 0, fov: Math.PI / 2 };
        const limiter = Marzipano.RectilinearView.limit.traditional(scene.sourceType === "cubemap" ? 4096 : 1920, 100 * Math.PI / 180, 120 * Math.PI / 180);
        const runtime = { scene: viewer.createScene({ source, geometry, view: new Marzipano.RectilinearView(initialView, limiter), pinFirstLevel: true }), view: null as any, initialView };
        runtime.view = runtime.scene.view();
        runtimeRef.current.set(scene.id, runtime);
      }
      if (!disposed && active?.id) runtimeRef.current.get(active.id)?.scene.switchTo();
    }
    createViewer().catch(() => undefined);
    return () => {
      disposed = true;
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      runtimeRef.current.clear();
      viewerRef.current?.destroy?.();
      viewerRef.current = null;
      if (mountRef.current) mountRef.current.innerHTML = "";
    };
  }, [scenes]);

  useEffect(() => {
    const runtime = active ? runtimeRef.current.get(active.id) : undefined;
    if (!runtime) return;
    runtime.view.setParameters({ ...runtime.initialView, fov: runtime.initialView.fov / zoom });
    runtime.scene.switchTo({ transitionDuration: 450 });
  }, [activeId, active]);

  useEffect(() => {
    const runtime = active ? runtimeRef.current.get(active.id) : undefined;
    if (!runtime) return;
    runtime.view.setFov(runtime.initialView.fov / zoom);
  }, [activeId, active, zoom]);

  const selectScene = (sceneId: string) => {
    if (sceneId === activeId) return;
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    setTransitioning(true);
    setActiveId(sceneId);
    setZoom(1);
    transitionTimerRef.current = window.setTimeout(() => setTransitioning(false), 600);
  };
  const resetView = () => {
    if (!active) return;
    setZoom(1);
    runtimeRef.current.get(active.id)?.view.setParameters(runtimeRef.current.get(active.id)?.initialView);
  };
  const turnView = (direction: -1 | 1) => {
    if (!active) return;
    runtimeRef.current.get(active.id)?.view.offsetYaw(direction * Math.PI / 4);
  };
  const fullscreen = () => document.documentElement.requestFullscreen?.();

  if (!active) return null;
  return <section className="tour-shell"><div className="tour-stage"><div ref={mountRef} className="marzipano-mount" aria-label={`${active.name} 360 degree panorama`} />{!active.hasPanorama && <div className="tour-empty-state"><div className="tour-empty-icon"><ScanLine size={22} /></div><p className="eyebrow">Scene ready for upload</p><h2>{active.name}</h2><p>Upload a genuine equirectangular 2:1 image from the owner portal to activate this scene.</p></div>}<div className="tour-vignette" />{transitioning && <div className="tour-transition"><ScanLine size={18} /><span>Entering {active.name}</span></div>}<div className="tour-topbar"><div><span className="tour-kicker"><Move3d size={14} /> IMMERSIVE TOUR</span><h1>{propertyName}</h1></div><div className="tour-tools"><button onClick={() => setShowMap(value => !value)} aria-label="Toggle scene map"><MapIcon size={17} /></button><button onClick={fullscreen} aria-label="Fullscreen"><Expand size={17} /></button><button onClick={resetView} aria-label="Reset view"><RotateCcw size={17} /></button></div></div><div className="tour-scene-label"><span>SCENE {String(active.sortOrder + 1).padStart(2, "0")}</span><strong>{active.name}</strong></div><div className="tour-controls"><button onClick={() => turnView(-1)} aria-label="Look left" title="Look left"><ChevronLeft size={20} /></button><button onClick={() => setZoom(value => Math.max(1, value - 0.15))} aria-label="Zoom out"><ZoomOut size={18} /></button><span className="zoom-label">{Math.round(zoom * 100)}%</span><button onClick={() => setZoom(value => Math.min(2.5, value + 0.15))} aria-label="Zoom in"><ZoomIn size={18} /></button><button onClick={() => turnView(1)} aria-label="Look right" title="Look right"><ChevronRight size={20} /></button></div>{active.hotspots.map(hotspot => <button className="tour-hotspot" key={hotspot.id} onClick={() => selectScene(hotspot.destinationId)}><span className="hotspot-pulse" /><span>{hotspot.label}</span></button>)}</div>{showMap && <aside className="scene-map"><div className="scene-map-head"><div><span className="eyebrow">CONNECTED SCENES</span><h3>Walk through the house</h3></div><Info size={17} /></div><div className="scene-list">{scenes.map(scene => <button className={`scene-list-item ${scene.id === active.id ? "active" : ""}`} onClick={() => selectScene(scene.id)} key={scene.id}><span className="scene-number">{String(scene.sortOrder + 1).padStart(2, "0")}</span><span><strong>{scene.name}</strong><small>{scene.hasPanorama ? "360° panorama" : "Upload needed"}</small></span><span className={`scene-dot ${scene.hasPanorama ? "ready" : "pending"}`} /></button>)}</div><p className="scene-map-note">Left and right buttons rotate the 360° view. Select a connected scene or hotspot to walk to the next area.</p></aside>}</section>;
}

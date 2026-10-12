"use client";

/**
 * VÉRO Photo Room Editor (Photorealistic Composite)
 *
 * Composites 3D PBR furniture over a 2D room photograph with matched lighting,
 * perspective estimation, and contact shadows.
 */

import React, {
  useRef,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import * as THREE from "three";
import { FURNITURE_CATALOG, WALL_MATERIALS } from "../studio/types";
import type { FurnitureCategory } from "../studio/types";
import { createArchitecturalFurnitureMesh } from "../studio/furniture-mesh-builder";
import { analyzePhoto, PhotoAnalysis } from "./photo-analyzer";
import {
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  Trash2,
  Plus,
  Layers,
  Undo2,
  Redo2,
  X,
  Check,
  Sparkles,
} from "lucide-react";
import { DesignInsightPanel } from "../studio/design-insight-panel";

// ─────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────

interface Point {
  x: number; // normalized 0–1
  y: number;
}

interface WallSelection {
  type: "polygon";
  points: Point[];
  closed: boolean;
}

interface PlacedPhotoFurniture {
  instanceId: string;
  type: string;
  name: string;
  category: string;
  position: [number, number, number]; // Three.js space [x, y, z]
  rotationY: number; // radians
  scale: number;
  fabricId?: string;
  frameId?: string;
}

interface HistoryEntry {
  furniture: PlacedPhotoFurniture[];
  wallSelection: WallSelection | null;
  wallMaterialId: string | null;
}

interface PhotoRoomEditorProps {
  photoUrl: string;
  onClose: () => void;
}

// ─────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────

export const PhotoRoomEditor: React.FC<PhotoRoomEditorProps> = ({
  photoUrl,
  onClose,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wallCanvasRef = useRef<HTMLCanvasElement>(null);
  const selectionCanvasRef = useRef<HTMLCanvasElement>(null);
  const threeCanvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  // ── State ──────────────────────────────────────────────────────────────────
  const [furniture, setFurniture] = useState<PlacedPhotoFurniture[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [wallSelection, setWallSelection] = useState<WallSelection | null>(null);
  const [wallMaterialId, setWallMaterialId] = useState<string | null>(null);
  const [mode, setMode] = useState<"place" | "wall-select" | "wall-done">("place");
  const [activeSheet, setActiveSheet] = useState<"none" | "furniture" | "walls">("none");
  const [furnCategory, setFurnCategory] = useState<FurnitureCategory>("seating");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [future, setFuture] = useState<HistoryEntry[]>([]);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<PhotoAnalysis | null>(null);

  // For wall polygon drawing
  const drawingPolygon = useRef<Point[]>([]);

  // Three.js References
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const furnitureGroupRef = useRef<THREE.Group | null>(null);
  const dirLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const floorPlaneRef = useRef<THREE.Mesh | null>(null);
  const animFrameId = useRef<number | null>(null);
  const raycaster = useRef(new THREE.Raycaster());
  const floorGeomPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0)); // y=0

  // Dragging state for 3D
  const isDragging = useRef(false);
  const dragInstanceId = useRef<string | null>(null);
  const dragOffset = useRef<THREE.Vector3>(new THREE.Vector3());

  // ── Toast helper ───────────────────────────────────────────────────────────
  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  }, []);

  // ── Snapshot for undo ──────────────────────────────────────────────────────
  const snapshot = useCallback(
    (f: PlacedPhotoFurniture[], ws: WallSelection | null, wm: string | null) => {
      setHistory((h) => [...h.slice(-20), { furniture: f, wallSelection: ws, wallMaterialId: wm }]);
      setFuture([]);
    },
    []
  );

  // ── Undo / Redo ────────────────────────────────────────────────────────────
  const undo = useCallback(() => {
    setHistory((h) => {
      if (h.length === 0) return h;
      const prev = h[h.length - 1];
      setFuture((f) => [{ furniture, wallSelection, wallMaterialId }, ...f]);
      setFurniture(prev.furniture);
      setWallSelection(prev.wallSelection);
      setWallMaterialId(prev.wallMaterialId);
      return h.slice(0, -1);
    });
  }, [furniture, wallSelection, wallMaterialId]);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setHistory((h) => [...h, { furniture, wallSelection, wallMaterialId }]);
      setFurniture(next.furniture);
      setWallSelection(next.wallSelection);
      setWallMaterialId(next.wallMaterialId);
      return f.slice(1);
    });
  }, [furniture, wallSelection, wallMaterialId]);

  // ── Image Analysis ─────────────────────────────────────────────────────────
  const handleImageLoad = () => {
    setImgLoaded(true);
    if (imgRef.current) {
      const result = analyzePhoto(imgRef.current);
      setAnalysis(result);
      updateThreeLighting(result);
    }
  };

  // ── Add furniture ─────────────────────────────────────────────────────────
  const addFurniture = useCallback(
    (type: string) => {
      const catalogItem = FURNITURE_CATALOG.find((f) => f.type === type);
      if (!catalogItem) return;

      const defaultFabric = catalogItem.availableFabrics?.[0]?.id;
      const defaultFrame = catalogItem.availableFrames?.[0]?.id;

      // Place in front of camera, on the floor
      const zOffset = -2.5; // distance from camera
      const xOffset = (Math.random() - 0.5) * 0.5;

      const newItem: PlacedPhotoFurniture = {
        instanceId: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        type,
        name: catalogItem.name,
        category: catalogItem.category,
        position: [xOffset, 0, zOffset],
        rotationY: 0,
        scale: 1,
        fabricId: defaultFabric,
        frameId: defaultFrame,
      };

      snapshot(furniture, wallSelection, wallMaterialId);
      setFurniture((prev) => [...prev, newItem]);
      setSelected(newItem.instanceId);
      setActiveSheet("none");
      toast(`${catalogItem.name} placed — drag to position`);
    },
    [furniture, wallSelection, wallMaterialId, snapshot, toast]
  );

  const removeFurniture = useCallback(
    (id: string) => {
      snapshot(furniture, wallSelection, wallMaterialId);
      setFurniture((prev) => prev.filter((f) => f.instanceId !== id));
      setSelected(null);
    },
    [furniture, wallSelection, wallMaterialId, snapshot]
  );

  const updateSelected = useCallback(
    (delta: Partial<Pick<PlacedPhotoFurniture, "scale" | "rotationY">>) => {
      if (!selected) return;
      setFurniture((prev) =>
        prev.map((f) =>
          f.instanceId === selected
            ? {
              ...f,
              scale: Math.max(0.3, Math.min(3, f.scale + (delta.scale ?? 0))),
              rotationY: f.rotationY + (delta.rotationY ?? 0),
            }
            : f
        )
      );
    },
    [selected]
  );

  // ── Three.js Initialization ────────────────────────────────────────────────
  useEffect(() => {
    if (!threeCanvasRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;

    const renderer = new THREE.WebGLRenderer({
      canvas: threeCanvasRef.current,
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Photorealistic rendering settings
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera setup: Estimate a typical room perspective.
    // We adjust camera height/angle later based on horizonY.
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 0); // Eye level roughly
    camera.lookAt(0, 0, -3);
    cameraRef.current = camera;

    // Lighting (will be updated by analysis)
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x444444, 0.6);
    scene.add(hemiLight);
    hemiLightRef.current = hemiLight;

    const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
    dirLight.position.set(5, 10, 5);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.bias = -0.0005;
    dirLight.shadow.camera.near = 0.5;
    dirLight.shadow.camera.far = 20;
    dirLight.shadow.camera.left = -5;
    dirLight.shadow.camera.right = 5;
    dirLight.shadow.camera.top = 5;
    dirLight.shadow.camera.bottom = -5;
    // Soft shadow edges
    dirLight.shadow.radius = 4;
    scene.add(dirLight);
    dirLightRef.current = dirLight;

    // Invisible shadow-catching floor plane
    const floorGeo = new THREE.PlaneGeometry(50, 50);
    const shadowMat = new THREE.ShadowMaterial({ opacity: 0.5 });
    const floor = new THREE.Mesh(floorGeo, shadowMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    scene.add(floor);
    floorPlaneRef.current = floor;

    // Furniture container
    const fGroup = new THREE.Group();
    scene.add(fGroup);
    furnitureGroupRef.current = fGroup;

    // Render loop
    const render = () => {
      renderer.render(scene, camera);
      animFrameId.current = requestAnimationFrame(render);
    };
    render();

    // Resize
    const handleResize = () => {
      if (!containerRef.current || !camera || !renderer) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      renderer.dispose();
    };
  }, []);

  // ── Update Three.js Lighting based on Photo Analysis ─────────────────────
  const updateThreeLighting = (res: PhotoAnalysis) => {
    if (!dirLightRef.current || !hemiLightRef.current || !cameraRef.current) return;

    // Adjust warmth (Color temperature)
    // Warm = more orange/yellow, Cool = more blue
    const warmColor = new THREE.Color(0xffeeda);
    const coolColor = new THREE.Color(0xddeeff);
    const lightColor = new THREE.Color().lerpColors(coolColor, warmColor, res.warmth);

    dirLightRef.current.color = lightColor;
    hemiLightRef.current.color = lightColor;

    // Base brightness
    dirLightRef.current.intensity = res.directionalStrength * res.brightness * 2.0;
    hemiLightRef.current.intensity = res.ambientStrength * res.brightness * 1.5;

    // Light direction
    const lx = res.lightX * 10;
    const ly = 10; // keep light relatively high for grounded shadows
    const lz = (res.lightY - 0.5) * 10 + 5; // front/back placement
    dirLightRef.current.position.set(lx, ly, lz);

    // Adjust camera perspective based on horizon
    // If horizon is high in the image, camera is looking down.
    // If horizon is low, camera is looking up / level.
    const pitch = (0.5 - res.horizonY) * Math.PI * 0.3; // tweak multiplier
    cameraRef.current.rotation.x = pitch;
    cameraRef.current.position.y = 1.0 + (1 - res.horizonY) * 1.0; // adjust height slightly
  };

  // ── Sync Furniture to Three.js ───────────────────────────────────────────
  useEffect(() => {
    if (!furnitureGroupRef.current) return;
    const group = furnitureGroupRef.current;

    // Clean up old meshes
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    }

    // Build new meshes
    furniture.forEach((item) => {
      const mesh = createArchitecturalFurnitureMesh(item as any, item.instanceId === selected);
      mesh.position.set(item.position[0], item.position[1], item.position[2]);
      mesh.rotation.y = item.rotationY;
      mesh.scale.set(item.scale, item.scale, item.scale);
      group.add(mesh);
    });
  }, [furniture, selected]);

  // ── Three.js Interaction (Drag/Drop) ─────────────────────────────────────
  const getIntersects = (e: React.PointerEvent) => {
    if (!containerRef.current || !cameraRef.current || !furnitureGroupRef.current) return [];
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.current.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
    return raycaster.current.intersectObjects(furnitureGroupRef.current.children, true);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (mode !== "place") return;

    const intersects = getIntersects(e);
    if (intersects.length > 0) {
      let current: THREE.Object3D | null = intersects[0].object;
      while (current && !current.userData?.instanceId && current.parent) {
        current = current.parent;
      }
      if (current && current.userData?.instanceId) {
        e.currentTarget.setPointerCapture(e.pointerId);
        const id = current.userData.instanceId;
        setSelected(id);

        // Start dragging
        isDragging.current = true;
        dragInstanceId.current = id;

        // Calculate offset between intersection point and object position
        if (cameraRef.current) {
          raycaster.current.ray.intersectPlane(floorGeomPlane.current, dragOffset.current);
          dragOffset.current.sub(current.position);
        }
        return;
      }
    }

    if (!isDragging.current) {
      setSelected(null);
    }
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current || !dragInstanceId.current || mode !== "place" || !cameraRef.current || !containerRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.current.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
    const hitPoint = new THREE.Vector3();
    if (raycaster.current.ray.intersectPlane(floorGeomPlane.current, hitPoint)) {
      // Apply offset
      hitPoint.sub(dragOffset.current);

      setFurniture((prev) =>
        prev.map((f) =>
          f.instanceId === dragInstanceId.current
            ? { ...f, position: [hitPoint.x, 0, hitPoint.z] }
            : f
        )
      );
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    isDragging.current = false;
    dragInstanceId.current = null;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };


  // ── Wall polygon drawing (2D Canvas) ─────────────────────────────────────
  const handleSelectionCanvasClick = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (mode !== "wall-select") return;
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;

      if (drawingPolygon.current.length >= 3) {
        const first = drawingPolygon.current[0];
        const dist = Math.hypot(px - first.x, py - first.y);
        if (dist < 0.04) {
          const closedPoly: WallSelection = {
            type: "polygon",
            points: [...drawingPolygon.current],
            closed: true,
          };
          drawingPolygon.current = [];
          snapshot(furniture, closedPoly, wallMaterialId);
          setWallSelection(closedPoly);
          setMode("wall-done");
          toast("Wall selected — choose a material below");
          return;
        }
      }

      drawingPolygon.current = [...drawingPolygon.current, { x: px, y: py }];
      renderSelectionCanvas();
    },
    [mode, furniture, wallMaterialId, snapshot, toast]
  );

  // ── Canvas rendering functions ─────────────────────────────────────────────
  const renderWallCanvas = useCallback(() => {
    const canvas = wallCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const W = container.clientWidth;
    const H = container.clientHeight;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    if (!wallSelection?.closed || !wallMaterialId) return;

    const mat = WALL_MATERIALS.find((m) => m.id === wallMaterialId);
    if (!mat) return;

    ctx.save();
    ctx.beginPath();
    wallSelection.points.forEach((pt, i) => {
      const px = pt.x * W;
      const py = pt.y * H;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.clip();

    ctx.fillStyle = mat.color;
    ctx.globalAlpha = 0.55;
    ctx.fillRect(0, 0, W, H);

    if (mat.roughness > 0.7) {
      ctx.globalAlpha = 0.07;
      for (let i = 0; i < H; i += 3) {
        const noise = Math.sin(i * 0.3) * 0.5 + 0.5;
        ctx.fillStyle = `rgba(255,255,255,${noise})`;
        ctx.fillRect(0, i, W, 1);
      }
    }

    ctx.restore();

    ctx.save();
    ctx.beginPath();
    wallSelection.points.forEach((pt, i) => {
      const px = pt.x * W;
      const py = pt.y * H;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.strokeStyle = mat.color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.8;
    ctx.stroke();
    ctx.restore();
  }, [wallSelection, wallMaterialId]);

  const renderSelectionCanvas = useCallback(() => {
    const canvas = selectionCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const W = container.clientWidth;
    const H = container.clientHeight;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);

    const pts = drawingPolygon.current;

    if (mode === "wall-select" && pts.length > 0) {
      ctx.save();
      ctx.beginPath();
      pts.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x * W, pt.y * H);
        else ctx.lineTo(pt.x * W, pt.y * H);
      });
      ctx.strokeStyle = "#96674C";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.globalAlpha = 0.9;
      ctx.stroke();
      ctx.restore();

      pts.forEach((pt, i) => {
        ctx.beginPath();
        ctx.arc(pt.x * W, pt.y * H, i === 0 ? 8 : 5, 0, Math.PI * 2);
        ctx.fillStyle = i === 0 ? "#96674C" : "#E8E3DA";
        ctx.globalAlpha = 0.9;
        ctx.fill();
        ctx.strokeStyle = "#07080E";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      if (pts.length >= 3) {
        ctx.font = "bold 11px monospace";
        ctx.fillStyle = "#96674C";
        ctx.globalAlpha = 0.95;
        ctx.fillText("Click orange dot to close polygon", pts[0].x * W + 14, pts[0].y * H - 10);
      }
    }

    if (wallSelection?.closed) {
      ctx.save();
      ctx.beginPath();
      wallSelection.points.forEach((pt, i) => {
        if (i === 0) ctx.moveTo(pt.x * W, pt.y * H);
        else ctx.lineTo(pt.x * W, pt.y * H);
      });
      ctx.closePath();
      ctx.strokeStyle = "#96674C";
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.globalAlpha = 0.6;
      ctx.stroke();
      ctx.restore();
    }
  }, [mode, wallSelection]);

  useEffect(() => {
    renderWallCanvas();
  }, [renderWallCanvas]);

  useEffect(() => {
    renderSelectionCanvas();
  }, [renderSelectionCanvas, mode]);

  useEffect(() => {
    const obs = new ResizeObserver(() => {
      renderWallCanvas();
      renderSelectionCanvas();
    });
    if (containerRef.current) obs.observe(containerRef.current);
    return () => obs.disconnect();
  }, [renderWallCanvas, renderSelectionCanvas]);

  const resetWall = useCallback(() => {
    snapshot(furniture, null, null);
    setWallSelection(null);
    setWallMaterialId(null);
    setMode("place");
    drawingPolygon.current = [];
    toast("Wall reset");
  }, [furniture, snapshot, toast]);

  const selectedItem = useMemo(
    () => furniture.find((f) => f.instanceId === selected) ?? null,
    [furniture, selected]
  );

  // ─────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black select-none">
      {/* ── Header ──────────────────────────────────────────────────────────── */}
      <header className="absolute top-0 left-0 right-0 z-50 h-14 px-4 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-[#07080E]/85 backdrop-blur-md px-3 py-2 border border-white/10 pointer-events-auto">
          <span className="text-[0.5625rem] tracking-[0.28em] font-mono uppercase text-[#E8E3DA]">VÉRO</span>
          <span className="w-1 h-1 rounded-full bg-[#96674C]" />
          <span className="text-[0.5rem] tracking-[0.22em] font-mono text-[#D1C5B1] uppercase">
            PHOTO SPATIAL PREVIEW (PHOTOREALISTIC)
          </span>
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          <button onClick={undo} disabled={history.length === 0}
            className="p-2 bg-[#07080E]/85 border border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] disabled:opacity-30 transition cursor-pointer">
            <Undo2 className="w-4 h-4" />
          </button>
          <button onClick={redo} disabled={future.length === 0}
            className="p-2 bg-[#07080E]/85 border border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] disabled:opacity-30 transition cursor-pointer">
            <Redo2 className="w-4 h-4" />
          </button>
          <button onClick={onClose}
            className="p-2 bg-[#07080E]/85 border border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] transition cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* ── Main composition area ──────────────────────────────────────────── */}
      <main
        ref={containerRef}
        className="relative flex-1 w-full overflow-hidden"
      >
        {/* Floating Design Insight Panel (Desktop) */}
        <div className="absolute top-16 left-4 z-30 max-w-sm w-full hidden sm:block">
          <DesignInsightPanel
            context={{
              furnitureTypes: furniture.map((f) => f.type),
              wallMaterialId: wallMaterialId,
            }}
            onAddPiece={addFurniture}
            onApplyPreset={(wId) => {
              snapshot(furniture, wallSelection, wallMaterialId);
              setWallMaterialId(wId);
              toast("Preset applied");
            }}
          />
        </div>

        {/* LAYER 1: Base room photo */}
        <img
          ref={imgRef}
          src={photoUrl}
          alt="Room"
          onLoad={handleImageLoad}
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
          style={{ zIndex: 1 }}
        />

        {/* LAYER 2: Wall material canvas */}
        <canvas
          ref={wallCanvasRef}
          className="absolute inset-0 pointer-events-none"
          style={{ zIndex: 2, mixBlendMode: "multiply" }}
        />

        {/* LAYER 3: Three.js Furniture Composite (WebXR shadow/lighting matched) */}
        <canvas
          ref={threeCanvasRef}
          className="absolute inset-0"
          style={{
            zIndex: 10,
            pointerEvents: mode === "place" ? "auto" : "none",
            touchAction: "none"
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerUp}
        />

        {/* LAYER 4: Polygon selection canvas (top, pointer-events only when drawing) */}
        <canvas
          ref={selectionCanvasRef}
          onClick={handleSelectionCanvasClick}
          className="absolute inset-0"
          style={{
            zIndex: 20,
            pointerEvents: mode === "wall-select" ? "auto" : "none",
            cursor: mode === "wall-select" ? "crosshair" : "default",
          }}
        />

        {mode === "wall-select" && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 pointer-events-none bg-[#07080E]/90 px-4 py-2 border border-[#96674C]/50 text-[0.5625rem] font-mono text-[#E8E3DA] tracking-wider uppercase whitespace-nowrap">
            Click to draw polygon around wall · {drawingPolygon.current.length === 0
              ? "Click first point"
              : drawingPolygon.current.length < 3
                ? `${drawingPolygon.current.length} points — need at least 3`
                : "Click orange dot to close polygon"}
          </div>
        )}
      </main>

      {/* ── Selected item controls bar ──────────────────────────────────────── */}
      {selectedItem && mode === "place" && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 bg-[#07080E]/95 border border-white/15 px-3 py-2 backdrop-blur-md">
          <span className="text-[0.5rem] font-mono uppercase text-[#96674C] tracking-widest mr-2 hidden sm:block">
            {selectedItem.name}
          </span>
          <button onClick={() => updateSelected({ scale: -0.15 })}
            className="p-1.5 text-[#8C8B88] hover:text-[#E8E3DA] border border-white/10 hover:border-white/30 cursor-pointer" title="Scale down">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button onClick={() => updateSelected({ scale: 0.15 })}
            className="p-1.5 text-[#8C8B88] hover:text-[#E8E3DA] border border-white/10 hover:border-white/30 cursor-pointer" title="Scale up">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={() => updateSelected({ rotationY: -Math.PI / 12 })}
            className="p-1.5 text-[#8C8B88] hover:text-[#E8E3DA] border border-white/10 hover:border-white/30 cursor-pointer" title="Rotate left">
            <RotateCcw className="w-4 h-4" />
          </button>
          <button onClick={() => updateSelected({ rotationY: Math.PI / 12 })}
            className="p-1.5 text-[#8C8B88] hover:text-[#E8E3DA] border border-white/10 hover:border-white/30 cursor-pointer" title="Rotate right">
            <RotateCcw className="w-4 h-4" style={{ transform: "scaleX(-1)" }} />
          </button>
          <button onClick={() => removeFurniture(selectedItem.instanceId)}
            className="p-1.5 text-rose-400 hover:text-rose-300 border border-rose-500/30 hover:border-rose-500 cursor-pointer ml-1" title="Remove">
            <Trash2 className="w-4 h-4" />
          </button>
          <button onClick={() => setSelected(null)}
            className="p-1.5 text-[#8C8B88] hover:text-[#E8E3DA] border border-white/10 cursor-pointer ml-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ── Slide-up sheets ─────────────────────────────────────────────────── */}
      {activeSheet !== "none" && (
        <div className="absolute bottom-20 left-0 right-0 mx-4 z-40 bg-[#07080E]/97 border border-[#E8E3DA]/15 p-4 backdrop-blur-xl max-h-72 overflow-y-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[0.625rem] tracking-[0.24em] font-mono uppercase text-[#96674C]">
              {activeSheet === "furniture"
                ? "ADD FURNITURE"
                : activeSheet === "walls"
                  ? "WALL MATERIAL"
                  : "DESIGN INSIGHT"}
            </span>
            <button onClick={() => setActiveSheet("none")}
              className="text-[#8C8B88] hover:text-[#E8E3DA] text-[0.625rem] font-mono cursor-pointer">✕</button>
          </div>

          {(activeSheet as string) === "insight" && (
            <DesignInsightPanel
              isMobileDrawer={true}
              context={{
                furnitureTypes: furniture.map((f) => f.type),
                wallMaterialId: wallMaterialId,
              }}
              onAddPiece={(t) => {
                addFurniture(t);
                setActiveSheet("none");
              }}
              onApplyPreset={(wId) => {
                snapshot(furniture, wallSelection, wallMaterialId);
                setWallMaterialId(wId);
                toast("Preset applied");
              }}
            />
          )}

          {activeSheet === "furniture" && (
            <div className="space-y-3">
              <div className="flex gap-1 text-[0.5625rem] font-mono uppercase">
                {(["seating", "tables", "lighting", "decor"] as FurnitureCategory[]).map((cat) => (
                  <button key={cat}
                    onClick={() => setFurnCategory(cat)}
                    className={`flex-1 py-1 border transition cursor-pointer ${furnCategory === cat
                        ? "border-[#E8E3DA] bg-white/10 text-[#E8E3DA]"
                        : "border-white/10 text-[#8C8B88] hover:text-[#D1C5B1]"
                      }`}>
                    {cat}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 gap-2">
                {FURNITURE_CATALOG.filter((f) => f.category === furnCategory).map((item) => (
                  <button key={item.type}
                    onClick={() => addFurniture(item.type)}
                    className="p-3 text-left border border-white/10 hover:border-[#96674C] bg-[#0E1015] transition cursor-pointer">
                    <p className="text-xs font-serif text-[#E8E3DA] truncate">{item.name}</p>
                    <p className="text-[0.5rem] font-mono text-[#96674C] mt-1">+ PLACE</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSheet === "walls" && (
            <div className="space-y-3">
              {mode === "place" && !wallSelection && (
                <p className="text-[0.625rem] font-mono text-[#8C8B88]">
                  First, use SELECT WALL to draw a polygon around your wall, then choose a material.
                </p>
              )}
              {(mode === "wall-done" || wallSelection?.closed) && (
                <p className="text-[0.5625rem] font-mono text-emerald-400">
                  ✓ Wall selected — click a material to apply
                </p>
              )}
              <div className="grid grid-cols-2 gap-2">
                {WALL_MATERIALS.map((mat) => (
                  <button key={mat.id}
                    onClick={() => {
                      if (!wallSelection?.closed) {
                        toast("Select a wall area first using SELECT WALL");
                        return;
                      }
                      snapshot(furniture, wallSelection, mat.id);
                      setWallMaterialId(mat.id);
                    }}
                    className={`p-3 text-left border transition cursor-pointer flex items-center gap-2 ${wallMaterialId === mat.id
                        ? "border-[#E8E3DA] bg-white/10"
                        : "border-white/10 bg-[#0E1015] hover:border-white/30"
                      }`}>
                    <span className="w-5 h-5 border border-white/20 shrink-0"
                      style={{ backgroundColor: mat.previewColor }} />
                    <span className="text-xs text-[#E8E3DA] truncate">{mat.name}</span>
                    {wallMaterialId === mat.id && <Check className="w-3 h-3 text-[#96674C] ml-auto shrink-0" />}
                  </button>
                ))}
              </div>
              {wallMaterialId && (
                <button onClick={resetWall}
                  className="w-full py-2 border border-rose-500/30 text-rose-400 text-[0.625rem] font-mono uppercase hover:border-rose-500 cursor-pointer">
                  RESET WALL
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* ── Bottom dock ──────────────────────────────────────────────────────── */}
      <div className="absolute bottom-4 left-0 right-0 z-40 flex items-center justify-center gap-2 px-4 pointer-events-none">
        <div className="flex items-center gap-1.5 bg-[#07080E]/92 border border-[#E8E3DA]/20 px-2 py-2 backdrop-blur-md pointer-events-auto">
          <button
            onClick={() => { setActiveSheet(activeSheet === "furniture" ? "none" : "furniture"); setMode("place"); }}
            className={`flex items-center gap-1.5 px-3 py-2 text-[0.5625rem] font-mono uppercase transition cursor-pointer ${activeSheet === "furniture" ? "bg-[#E8E3DA] text-[#07080E]" : "text-[#E8E3DA] hover:bg-white/10"
              }`}>
            <Plus className="w-3.5 h-3.5" />
            <span>ADD PIECE</span>
          </button>

          <button
            onClick={() => {
              if (mode === "wall-select") {
                drawingPolygon.current = [];
                setMode(wallSelection?.closed ? "wall-done" : "place");
              } else {
                drawingPolygon.current = [];
                setMode("wall-select");
                setActiveSheet("none");
                toast("Click points around your wall — close by clicking first point");
              }
            }}
            className={`flex items-center gap-1.5 px-3 py-2 text-[0.5625rem] font-mono uppercase transition cursor-pointer ${mode === "wall-select" ? "bg-[#96674C] text-white" : "text-[#D1C5B1] hover:bg-white/10"
              }`}>
            <Layers className="w-3.5 h-3.5" />
            <span>SELECT WALL</span>
          </button>

          <button
            onClick={() => { setActiveSheet(activeSheet === "walls" ? "none" : "walls"); }}
            className={`flex items-center gap-1.5 px-3 py-2 text-[0.5625rem] font-mono uppercase transition cursor-pointer ${activeSheet === "walls" ? "bg-[#E8E3DA] text-[#07080E]" : "text-[#D1C5B1] hover:bg-white/10"
              }`}>
            <span>MATERIALS</span>
            {wallMaterialId && <span className="w-2 h-2 rounded-full bg-[#96674C]" />}
          </button>

          <button
            onClick={() => { setActiveSheet(activeSheet === ("insight" as any) ? "none" : ("insight" as any)); }}
            className={`sm:hidden flex items-center gap-1.5 px-3 py-2 text-[0.5625rem] font-mono uppercase transition cursor-pointer ${activeSheet === ("insight" as any) ? "bg-[#E8E3DA] text-[#07080E]" : "text-[#D1C5B1] hover:bg-white/10"
              }`}>
            <Sparkles className="w-3.5 h-3.5 text-[#96674C]" />
            <span>INSIGHT</span>
          </button>

          <div className="hidden sm:flex items-center gap-1 px-2 text-[0.5rem] font-mono text-[#8C8B88]/70 uppercase border-l border-white/10">
            <Move className="w-3 h-3" />
            <span>DRAG PIECES</span>
          </div>
        </div>
      </div>

      {/* ── Toast ────────────────────────────────────────────────────────────── */}
      {toastMsg && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-[#111216]/95 border border-[#E8E3DA]/30 px-4 py-2 text-[0.5625rem] tracking-[0.22em] font-mono text-[#E8E3DA] uppercase shadow-2xl whitespace-nowrap">
          {toastMsg}
        </div>
      )}
    </div>
  );
};

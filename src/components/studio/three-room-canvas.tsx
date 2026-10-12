"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import {
  StudioDesignState,
  WALL_MATERIALS,
  FLOOR_MATERIALS,
  PlacedFurniture,
  FURNITURE_CATALOG,
} from "./types";
import { createArchitecturalFurnitureMesh } from "./furniture-mesh-builder";

interface ThreeRoomCanvasProps {
  state: StudioDesignState;
  onSelectFurniture: (id: string | null) => void;
  onUpdateFurnitureTransform: (
    id: string,
    position: [number, number, number],
    rotationY: number
  ) => void;
}

export const ThreeRoomCanvas: React.FC<ThreeRoomCanvasProps> = ({
  state,
  onSelectFurniture,
  onUpdateFurnitureTransform,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameId = useRef<number | null>(null);
  const furnitureGroupRef = useRef<THREE.Group | null>(null);
  const roomMeshesRef = useRef<{
    walls: THREE.Mesh[];
    floor: THREE.Mesh | null;
    ceiling: THREE.Mesh | null;
  }>({
    walls: [],
    floor: null,
    ceiling: null,
  });

  // Lights refs for dynamic smooth transitions
  const sunLightRef = useRef<THREE.DirectionalLight | null>(null);
  const hemiLightRef = useRef<THREE.HemisphereLight | null>(null);
  const ambientLightRef = useRef<THREE.AmbientLight | null>(null);
  const lampLightRef = useRef<THREE.PointLight | null>(null);

  // Interaction State
  const isPointerDown = useRef(false);
  const pointerStart = useRef({ x: 0, y: 0 });
  const cameraTarget = useRef<THREE.Vector3>(new THREE.Vector3(0, 1.1, 0));
  const cameraAngles = useRef<{ theta: number; phi: number; radius: number }>({
    theta: 0.45, // horizontal orbit
    phi: 1.25, // vertical pitch
    radius: 7.2, // distance
  });

  const [isWebGlSupported, setIsWebGlSupported] = useState(true);
  const [isDraggingObject, setIsDraggingObject] = useState(false);

  // -------------------------------------------------------------------------
  // 1. INITIALIZE THREE.JS SCENE
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!containerRef.current) return;

    // Check WebGL availability gracefully
    try {
      const canvasTest = document.createElement("canvas");
      const gl =
        canvasTest.getContext("webgl") ||
        canvasTest.getContext("experimental-webgl");
      if (!gl) {
        setIsWebGlSupported(false);
        return;
      }
    } catch {
      setIsWebGlSupported(false);
      return;
    }

    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // Scene setup
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color("#08090E");
    scene.fog = new THREE.FogExp2(new THREE.Color("#08090E"), 0.045);

    // Architectural Camera (approx 32mm focal length perspective)
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 50);
    cameraRef.current = camera;
    updateCameraPosition();

    // High fidelity WebGL renderer with soft shadows
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // -----------------------------------------------------------------------
    // LIGHTING SETUP
    // -----------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(0xe8e3da, 0x111216, 0.4);
    hemiLightRef.current = hemiLight;
    scene.add(hemiLight);

    const ambientLight = new THREE.AmbientLight(0x22242a, 0.35);
    ambientLightRef.current = ambientLight;
    scene.add(ambientLight);

    // Directional Sunlight (Casting architectural shadows)
    const sunLight = new THREE.DirectionalLight(0xfff0db, 1.6);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 2048;
    sunLight.shadow.mapSize.height = 2048;
    sunLight.shadow.camera.near = 0.5;
    sunLight.shadow.camera.far = 25;
    sunLight.shadow.camera.left = -6;
    sunLight.shadow.camera.right = 6;
    sunLight.shadow.camera.top = 6;
    sunLight.shadow.camera.bottom = -6;
    sunLight.shadow.bias = -0.0004;
    sunLightRef.current = sunLight;
    scene.add(sunLight);

    // Warm Interior Accent Luminaire (downlight from floor lamp)
    const lampLight = new THREE.PointLight(0xffb870, 1.8, 6, 1.8);
    lampLight.position.set(2.2, 1.7, -1.2);
    lampLight.castShadow = true;
    lampLightRef.current = lampLight;
    scene.add(lampLight);

    // -----------------------------------------------------------------------
    // BUILD ROTTERDAM PENTHOUSE ARCHITECTURE
    // -----------------------------------------------------------------------
    buildArchitecturalRoom(scene);

    // Group for dynamic interactive furniture
    const furnitureGroup = new THREE.Group();
    furnitureGroupRef.current = furnitureGroup;
    scene.add(furnitureGroup);

    // -----------------------------------------------------------------------
    // RENDER LOOP
    // -----------------------------------------------------------------------
    const render = () => {
      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
      animFrameId.current = requestAnimationFrame(render);
    };
    render();

    // -----------------------------------------------------------------------
    // RESIZE LISTENER
    // -----------------------------------------------------------------------
    const handleResize = () => {
      if (!container || !rendererRef.current || !cameraRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, []);

  // -------------------------------------------------------------------------
  // CAMERA POSITION CALCULATOR
  // -------------------------------------------------------------------------
  const updateCameraPosition = useCallback(() => {
    if (!cameraRef.current) return;
    const { theta, phi, radius } = cameraAngles.current;
    const x = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    const z = radius * Math.sin(phi) * Math.cos(theta);

    cameraRef.current.position.set(
      cameraTarget.current.x + x,
      cameraTarget.current.y + y,
      cameraTarget.current.z + z
    );
    cameraRef.current.lookAt(cameraTarget.current);
  }, []);

  // -------------------------------------------------------------------------
  // 2. BUILD ARCHITECTURAL ROOM (Walls, Floor, Windows, Exterior View)
  // -------------------------------------------------------------------------
  const buildArchitecturalRoom = (scene: THREE.Scene) => {
    const roomWidth = 10;
    const roomLength = 10;
    const roomHeight = 3.6;

    // Floor Mesh
    const floorGeo = new THREE.PlaneGeometry(roomWidth, roomLength, 32, 32);
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x3f2d22,
      roughness: 0.55,
      metalness: 0.08,
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.name = "architectural-floor";
    scene.add(floor);
    roomMeshesRef.current.floor = floor;

    // Ceiling Mesh
    const ceilingGeo = new THREE.PlaneGeometry(roomWidth, roomLength);
    const ceilingMat = new THREE.MeshStandardMaterial({
      color: 0x6b6c6e,
      roughness: 0.9,
      metalness: 0.02,
    });
    const ceiling = new THREE.Mesh(ceilingGeo, ceilingMat);
    ceiling.position.y = roomHeight;
    ceiling.rotation.x = Math.PI / 2;
    ceiling.name = "architectural-ceiling";
    scene.add(ceiling);
    roomMeshesRef.current.ceiling = ceiling;

    // Wall Material (initial raw concrete)
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x6b6c6e,
      roughness: 0.88,
      metalness: 0.05,
    });

    const walls: THREE.Mesh[] = [];

    // Back Wall (Z = -roomLength / 2)
    const backWallGeo = new THREE.PlaneGeometry(roomWidth, roomHeight);
    const backWall = new THREE.Mesh(backWallGeo, wallMat);
    backWall.position.set(0, roomHeight / 2, -roomLength / 2);
    backWall.receiveShadow = true;
    backWall.name = "architectural-wall-back";
    scene.add(backWall);
    walls.push(backWall);

    // Right Concrete Feature Wall (X = roomWidth / 2)
    const rightWallGeo = new THREE.PlaneGeometry(roomLength, roomHeight);
    const rightWall = new THREE.Mesh(rightWallGeo, wallMat);
    rightWall.position.set(roomWidth / 2, roomHeight / 2, 0);
    rightWall.rotation.y = -Math.PI / 2;
    rightWall.receiveShadow = true;
    rightWall.name = "architectural-wall-right";
    scene.add(rightWall);
    walls.push(rightWall);

    // Left Wall with Massive Architectural Window Aperture
    // Top beam above window
    const windowTopGeo = new THREE.BoxGeometry(0.3, 0.7, roomLength);
    const windowTop = new THREE.Mesh(windowTopGeo, wallMat);
    windowTop.position.set(-roomWidth / 2, roomHeight - 0.35, 0);
    windowTop.castShadow = true;
    windowTop.receiveShadow = true;
    scene.add(windowTop);
    walls.push(windowTop);

    // Window Sills / Frames (Anodized dark bronze mullions)
    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x18191c,
      roughness: 0.35,
      metalness: 0.85,
    });

    // Glass Panes
    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.18,
      roughness: 0.05,
      transmission: 0.9,
      ior: 1.5,
    });
    const glassPane = new THREE.Mesh(
      new THREE.PlaneGeometry(roomLength - 0.4, roomHeight - 0.7),
      glassMat
    );
    glassPane.position.set(-roomWidth / 2 + 0.05, (roomHeight - 0.7) / 2, 0);
    glassPane.rotation.y = Math.PI / 2;
    scene.add(glassPane);

    // Window Mullions (vertical & horizontal steel divides)
    for (let i = -3; i <= 3; i += 2) {
      const mullion = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, roomHeight - 0.7, 0.06),
        frameMat
      );
      mullion.position.set(-roomWidth / 2 + 0.05, (roomHeight - 0.7) / 2, i);
      mullion.castShadow = true;
      scene.add(mullion);
    }

    // Exterior Architectural Backdrop outside window (Valley Mist & Mountain Silhouettes)
    const exteriorGeo = new THREE.PlaneGeometry(24, 14);
    const exteriorMat = new THREE.MeshBasicMaterial({
      color: 0x483a32,
    });
    // Load exterior view texture
    new THREE.TextureLoader().load(
      "/images/hero-clouds-sky.jpg",
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        exteriorMat.map = texture;
        exteriorMat.color.setHex(0xffffff);
        exteriorMat.needsUpdate = true;
      },
      undefined,
      () => {
        // Fallback tone
        exteriorMat.color.setHex(0x3d3530);
      }
    );
    const exteriorBackdrop = new THREE.Mesh(exteriorGeo, exteriorMat);
    exteriorBackdrop.position.set(-roomWidth / 2 - 4.5, roomHeight / 2 + 0.5, 0);
    exteriorBackdrop.rotation.y = Math.PI / 2;
    scene.add(exteriorBackdrop);

    // Architectural Travertine Baseboard / Plinth
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x222326,
      roughness: 0.7,
      metalness: 0.2,
    });
    const plinthBack = new THREE.Mesh(
      new THREE.BoxGeometry(roomWidth, 0.12, 0.04),
      plinthMat
    );
    plinthBack.position.set(0, 0.06, -roomLength / 2 + 0.02);
    scene.add(plinthBack);

    const plinthRight = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.12, roomLength),
      plinthMat
    );
    plinthRight.position.set(roomWidth / 2 - 0.02, 0.06, 0);
    scene.add(plinthRight);

    roomMeshesRef.current.walls = walls;
  };

  // -------------------------------------------------------------------------
  // 3. REACT TO MATERIAL & LIGHTING STATE UPDATES
  // -------------------------------------------------------------------------
  useEffect(() => {
    // Update Wall Material
    const wallOpt = WALL_MATERIALS.find((m) => m.id === state.wallMaterialId);
    if (wallOpt && roomMeshesRef.current.walls.length > 0) {
      roomMeshesRef.current.walls.forEach((wallMesh) => {
        if (wallMesh.material instanceof THREE.MeshStandardMaterial) {
          wallMesh.material.color.set(wallOpt.color);
          wallMesh.material.roughness = wallOpt.roughness;
          wallMesh.material.metalness = wallOpt.metalness;
          wallMesh.material.needsUpdate = true;
        }
      });
    }

    // Update Floor Material
    const floorOpt = FLOOR_MATERIALS.find((m) => m.id === state.floorMaterialId);
    if (floorOpt && roomMeshesRef.current.floor) {
      if (roomMeshesRef.current.floor.material instanceof THREE.MeshStandardMaterial) {
        roomMeshesRef.current.floor.material.color.set(floorOpt.color);
        roomMeshesRef.current.floor.material.roughness = floorOpt.roughness;
        roomMeshesRef.current.floor.material.metalness = floorOpt.metalness;
        roomMeshesRef.current.floor.material.needsUpdate = true;
      }
    }
  }, [state.wallMaterialId, state.floorMaterialId]);

  // Update Lighting Atmosphere smoothly
  useEffect(() => {
    if (!sunLightRef.current || !hemiLightRef.current || !ambientLightRef.current || !lampLightRef.current)
      return;

    const { lightMode, sunSettings } = state;
    const sun = sunLightRef.current;
    const hemi = hemiLightRef.current;
    const amb = ambientLightRef.current;
    const lamp = lampLightRef.current;

    // Calculate sun vector from azimuth & elevation
    const radAz = (sunSettings.azimuth * Math.PI) / 180;
    const radEl = (sunSettings.elevation * Math.PI) / 180;
    const dist = 10;
    const sx = -dist * Math.cos(radEl) * Math.sin(radAz);
    const sy = dist * Math.sin(radEl);
    const sz = -dist * Math.cos(radEl) * Math.cos(radAz);
    sun.position.set(sx, sy, sz);

    if (lightMode === "daylight") {
      // 5500K bright clear architectural daylight
      sun.color.setHex(0xfff6ec);
      sun.intensity = 1.8 * sunSettings.intensity;
      hemi.color.setHex(0xf0ece1);
      hemi.groundColor.setHex(0x181a1f);
      hemi.intensity = 0.55;
      amb.intensity = 0.4;
      lamp.intensity = 0.5; // subtle daylight fill
      if (sceneRef.current) sceneRef.current.background = new THREE.Color("#0c0e14");
    } else if (lightMode === "dusk") {
      // 2700K golden amber dusk breaking through clouds
      sun.color.setHex(0xffb87a);
      sun.intensity = 1.4 * sunSettings.intensity;
      hemi.color.setHex(0xd4af8a);
      hemi.groundColor.setHex(0x1a120c);
      hemi.intensity = 0.45;
      amb.intensity = 0.3;
      lamp.intensity = 2.0; // warm glowing interior downlight
      lamp.color.setHex(0xffaa5e);
      if (sceneRef.current) sceneRef.current.background = new THREE.Color("#09080b");
    } else {
      // 1800K deep nocturne downlight
      sun.color.setHex(0x42526b);
      sun.intensity = 0.25;
      hemi.color.setHex(0x28303f);
      hemi.groundColor.setHex(0x06070a);
      hemi.intensity = 0.2;
      amb.intensity = 0.15;
      lamp.intensity = 2.6; // prominent architectural focal lighting
      lamp.color.setHex(0xffa147);
      if (sceneRef.current) sceneRef.current.background = new THREE.Color("#050508");
    }
  }, [state.lightMode, state.sunSettings]);

  // Camera Mode Transitions
  useEffect(() => {
    if (state.cameraMode === "explore") {
      cameraAngles.current = { theta: 0.45, phi: 1.25, radius: 7.2 };
      cameraTarget.current.set(0, 1.1, 0);
    } else if (state.cameraMode === "design") {
      // Elevated perspective view optimized for placing furniture
      cameraAngles.current = { theta: 0.35, phi: 0.95, radius: 8.4 };
      cameraTarget.current.set(0, 0.4, 0);
    } else if (state.cameraMode === "focus") {
      // Close architectural crop
      cameraAngles.current = { theta: 0.6, phi: 1.35, radius: 4.8 };
      cameraTarget.current.set(0, 0.8, -0.4);
    }
    updateCameraPosition();
  }, [state.cameraMode, updateCameraPosition]);

  // -------------------------------------------------------------------------
  // 4. GENERATE 3D FURNITURE MESHES IN SCENE
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!furnitureGroupRef.current) return;
    const group = furnitureGroupRef.current;

    // Clear old furniture objects safely
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    }

    // Build each placed piece from catalog specs using shared architectural mesh builder
    state.furniture.forEach((item) => {
      const furnitureObj = createArchitecturalFurnitureMesh(item, item.instanceId === state.selectedInstanceId);
      furnitureObj.position.set(item.position[0], item.position[1], item.position[2]);
      furnitureObj.rotation.y = item.rotationY;
      furnitureObj.scale.set(item.scale, item.scale, item.scale);
      furnitureObj.userData = { instanceId: item.instanceId };
      group.add(furnitureObj);
    });
  }, [state.furniture, state.selectedInstanceId]);

  // -------------------------------------------------------------------------
  // 5. MOUSE & TOUCH ORBIT CONTROLS (Sensible boundaries, no clipping walls)
  // -------------------------------------------------------------------------
  const handlePointerDown = (e: React.PointerEvent) => {
    // Only capture left click / primary pointer
    if (e.button !== 0 && e.pointerType === "mouse") return;
    isPointerDown.current = true;
    pointerStart.current = { x: e.clientX, y: e.clientY };

    // Raycast to check if an object was clicked
    handleRaycastSelect(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDown.current) return;
    const dx = e.clientX - pointerStart.current.x;
    const dy = e.clientY - pointerStart.current.y;
    pointerStart.current = { x: e.clientX, y: e.clientY };

    if (isDraggingObject && state.selectedInstanceId) {
      // Reposition selected furniture along floor plane
      const selected = state.furniture.find((f) => f.instanceId === state.selectedInstanceId);
      if (selected) {
        const factor = 0.008;
        const newX = Math.max(-4, Math.min(4, selected.position[0] + dx * factor));
        const newZ = Math.max(-4, Math.min(4, selected.position[2] + dy * factor));
        onUpdateFurnitureTransform(selected.instanceId, [newX, 0, newZ], selected.rotationY);
      }
    } else {
      // Controlled architectural orbit
      cameraAngles.current.theta += dx * 0.005;
      // Clamp vertical angle to prevent flipping or seeing under floor
      cameraAngles.current.phi = Math.max(0.7, Math.min(1.5, cameraAngles.current.phi + dy * 0.004));
      updateCameraPosition();
    }
  };

  const handlePointerUp = () => {
    isPointerDown.current = false;
    setIsDraggingObject(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    // Smooth bounded architectural zoom
    cameraAngles.current.radius = Math.max(
      3.2,
      Math.min(10.5, cameraAngles.current.radius + e.deltaY * 0.005)
    );
    updateCameraPosition();
  };

  // Raycasting for object selection
  const handleRaycastSelect = (clientX: number, clientY: number) => {
    if (!containerRef.current || !cameraRef.current || !furnitureGroupRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);

    const intersects = raycaster.intersectObjects(furnitureGroupRef.current.children, true);
    if (intersects.length > 0) {
      // Traverse up to find userData instanceId
      let current: THREE.Object3D | null = intersects[0].object;
      while (current && !current.userData?.instanceId && current.parent) {
        current = current.parent;
      }
      if (current && current.userData?.instanceId) {
        onSelectFurniture(current.userData.instanceId);
        return;
      }
    }
  };

  if (!isWebGlSupported) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#07080E] text-center p-8 border border-white/10">
        <p className="font-serif text-2xl text-[#E8E3DA] mb-3">
          Fallback Architectural Canvas Active
        </p>
        <p className="text-xs text-[#8C8B88] max-w-md uppercase tracking-wider mb-6">
          Your graphics environment is using high-resolution static spatial rendering.
          Full materials, lighting modes, and furniture catalog are available.
        </p>
        <img
          src="/images/hero-interior.jpg"
          alt="Architectural space preview"
          className="max-w-md w-full border border-white/10"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
      onWheel={handleWheel}
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none overflow-hidden touch-none"
    >
      {/* Viewport Telemetry Badge */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none flex items-center gap-2 bg-[#07080E]/70 backdrop-blur-md px-3 py-1.5 border border-white/10 text-[0.5625rem] tracking-[0.2em] font-mono text-[#D1C5B1] uppercase">
        <span className="w-1.5 h-1.5 rounded-full bg-[#96674C] animate-pulse" />
        <span>3D SPATIAL RUNTIME / ROTTERDAM PENTHOUSE</span>
      </div>

      {/* Mode hint */}
      <div className="absolute bottom-4 left-4 z-20 pointer-events-none text-[0.5625rem] tracking-[0.24em] font-mono text-[#8C8B88] uppercase bg-[#07080E]/60 px-3 py-1 border border-white/5">
        DRAG TO ORBIT • SCROLL TO ZOOM • CLICK OBJECT TO INSPECT
      </div>
    </div>
  );
};

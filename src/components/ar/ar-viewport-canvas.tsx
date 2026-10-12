"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import * as THREE from "three";
import { PlacedFurniture, WALL_MATERIALS } from "../studio/types";
import { createArchitecturalFurnitureMesh } from "../studio/furniture-mesh-builder";
import { ARTrackingStatus, ARSurfaceHit } from "./spatial-adapter";

interface ARViewportCanvasProps {
  furniture: PlacedFurniture[];
  selectedInstanceId: string | null;
  selectedWallMaterialId: string | null;
  onSelectFurniture: (id: string | null) => void;
  onPlaceAtSurface: (position: [number, number, number]) => void;
  onTrackingStatusChange?: (status: ARTrackingStatus) => void;
  isPlacementMode: boolean;
  selectedPieceTypeToPlace: string | null;
  usePhotoFeed?: string | null;
}

export const ARViewportCanvas: React.FC<ARViewportCanvasProps> = ({
  furniture,
  selectedInstanceId,
  selectedWallMaterialId,
  onSelectFurniture,
  onPlaceAtSurface,
  onTrackingStatusChange,
  isPlacementMode,
  selectedPieceTypeToPlace,
  usePhotoFeed,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const animFrameId = useRef<number | null>(null);
  const furnitureGroupRef = useRef<THREE.Group | null>(null);
  const reticleRef = useRef<THREE.Group | null>(null);
  const wallOverlayRef = useRef<THREE.Mesh | null>(null);

  const [cameraPermission, setCameraPermission] = useState<
    "prompt" | "granted" | "denied" | "unsupported"
  >("prompt");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deviceOrientationActive, setDeviceOrientationActive] = useState<boolean>(false);

  // Floor plane raycasting for camera-spatial placement
  const floorPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 1.4)); // Camera estimated 1.4m above floor
  const raycaster = useRef(new THREE.Raycaster());

  // -------------------------------------------------------------------------
  // 1. INITIALIZE CAMERA FEED
  // -------------------------------------------------------------------------
  const startCamera = useCallback(async () => {
    if (usePhotoFeed) {
      setCameraPermission("granted");
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraPermission("unsupported");
      setErrorMessage("Live camera access is not supported in this browser environment.");
      return;
    }

    try {
      setErrorMessage(null);
      // Request rear camera for environmental spatial perception
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraPermission("granted");
        onTrackingStatusChange?.("floor-detected");
      }
    } catch (err: unknown) {
      const e = err as { name?: string; message?: string };
      if (e.name === "NotAllowedError" || e.name === "PermissionDeniedError") {
        setCameraPermission("denied");
        setErrorMessage("Camera permission was denied in your browser settings.");
      } else {
        setCameraPermission("unsupported");
        setErrorMessage(
          e.message || "Unable to acquire camera stream. You can upload a room photograph as fallback."
        );
      }
    }
  }, [usePhotoFeed, onTrackingStatusChange]);

  useEffect(() => {
    startCamera();

    return () => {
      // Clean up camera stream
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [startCamera]);

  // -------------------------------------------------------------------------
  // 2. DEVICE SENSORS (GYROSCOPE / MOTION) FOR CALM PERSPECTIVE
  // -------------------------------------------------------------------------
  useEffect(() => {
    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma !== null && e.beta !== null && cameraRef.current) {
        setDeviceOrientationActive(true);
        // Map subtle device tilt into camera view matrix
        const pitch = (THREE.MathUtils.degToRad(e.beta - 45) * 0.4);
        const roll = (THREE.MathUtils.degToRad(e.gamma) * 0.4);
        cameraRef.current.rotation.x = Math.max(-0.6, Math.min(0.6, -pitch));
        cameraRef.current.rotation.z = Math.max(-0.4, Math.min(0.4, -roll));
      }
    };

    if (typeof window !== "undefined" && window.DeviceOrientationEvent) {
      window.addEventListener("deviceorientation", handleOrientation, true);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("deviceorientation", handleOrientation, true);
      }
    };
  }, []);

  // -------------------------------------------------------------------------
  // 3. INITIALIZE THREE.JS AR OVERLAY CANVAS
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!containerRef.current) return;
    const container = containerRef.current;
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera calibrated to mobile spatial field of view (approx 68 deg vertical FOV)
    const camera = new THREE.PerspectiveCamera(65, width / height, 0.1, 100);
    camera.position.set(0, 1.4, 2.5); // 1.4m standing eye height looking slightly downward
    camera.lookAt(0, 0, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // -----------------------------------------------------------------------
    // LIGHTING (NATURAL ENVIRONMENTAL FILL FOR PHYSICAL HARMONY)
    // -----------------------------------------------------------------------
    const hemiLight = new THREE.HemisphereLight(0xfff6ec, 0x22242a, 0.7);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffedd4, 1.2);
    dirLight.position.set(2, 4, 3);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 1024;
    dirLight.shadow.mapSize.height = 1024;
    dirLight.shadow.bias = -0.001;
    scene.add(dirLight);

    // Shadow Catcher Floor (Invisible floor that receives real shadows)
    const shadowFloorGeo = new THREE.PlaneGeometry(30, 30);
    const shadowFloorMat = new THREE.ShadowMaterial({ opacity: 0.32 });
    const shadowFloor = new THREE.Mesh(shadowFloorGeo, shadowFloorMat);
    shadowFloor.rotation.x = -Math.PI / 2;
    shadowFloor.position.y = 0;
    shadowFloor.receiveShadow = true;
    scene.add(shadowFloor);

    // -----------------------------------------------------------------------
    // SUBTLE ARCHITECTURAL RETICLE (Floor Placement Indicator)
    // -----------------------------------------------------------------------
    const reticleGroup = new THREE.Group();
    // Inner dot
    const centerDot = new THREE.Mesh(
      new THREE.CircleGeometry(0.04, 32),
      new THREE.MeshBasicMaterial({ color: 0xe8e3da, transparent: true, opacity: 0.85 })
    );
    centerDot.rotation.x = -Math.PI / 2;
    reticleGroup.add(centerDot);

    // Outer thin circular ring
    const ringGeo = new THREE.RingGeometry(0.24, 0.25, 48);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xd1c5b1,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    reticleGroup.add(ringMesh);

    reticleGroup.position.set(0, 0.002, -1.0);
    reticleRef.current = reticleGroup;
    scene.add(reticleGroup);

    // Group for placed AR furniture
    const furnGroup = new THREE.Group();
    furnitureGroupRef.current = furnGroup;
    scene.add(furnGroup);

    // -----------------------------------------------------------------------
    // RENDER LOOP
    // -----------------------------------------------------------------------
    const render = () => {
      // Subtle gentle breathing pulse on placement ring
      if (reticleRef.current && isPlacementMode) {
        const time = Date.now() * 0.003;
        const scale = 1 + Math.sin(time) * 0.05;
        reticleRef.current.scale.set(scale, scale, scale);
      }

      if (rendererRef.current && sceneRef.current && cameraRef.current) {
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      }
      animFrameId.current = requestAnimationFrame(render);
    };
    render();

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
  }, [isPlacementMode]);

  // -------------------------------------------------------------------------
  // 4. SYNC FURNITURE TO AR THREE.JS SCENE
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!furnitureGroupRef.current) return;
    const group = furnitureGroupRef.current;

    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    }

    furniture.forEach((item) => {
      const mesh = createArchitecturalFurnitureMesh(item, item.instanceId === selectedInstanceId);
      mesh.position.set(item.position[0], item.position[1], item.position[2]);
      mesh.rotation.y = item.rotationY;
      mesh.scale.set(item.scale, item.scale, item.scale);
      group.add(mesh);
    });
  }, [furniture, selectedInstanceId]);

  // -------------------------------------------------------------------------
  // 5. WALL CUSTOMIZATION OVERLAY
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!sceneRef.current) return;
    const scene = sceneRef.current;

    if (!selectedWallMaterialId) {
      if (wallOverlayRef.current) {
        scene.remove(wallOverlayRef.current);
        wallOverlayRef.current = null;
      }
      return;
    }

    const wallMatDef = WALL_MATERIALS.find((m) => m.id === selectedWallMaterialId);
    if (!wallMatDef) return;

    if (!wallOverlayRef.current) {
      // Architectural vertical wall plane at depth Z = -4m
      const wallGeo = new THREE.PlaneGeometry(12, 6);
      const wallMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(wallMatDef.color),
        roughness: wallMatDef.roughness,
        metalness: wallMatDef.metalness,
        transparent: true,
        opacity: 0.68,
      });
      const wallMesh = new THREE.Mesh(wallGeo, wallMat);
      wallMesh.position.set(0, 2.5, -4.5);
      wallOverlayRef.current = wallMesh;
      scene.add(wallMesh);
    } else {
      if (wallOverlayRef.current.material instanceof THREE.MeshStandardMaterial) {
        wallOverlayRef.current.material.color.set(wallMatDef.color);
        wallOverlayRef.current.material.roughness = wallMatDef.roughness;
        wallOverlayRef.current.material.metalness = wallMatDef.metalness;
        wallOverlayRef.current.material.needsUpdate = true;
      }
    }
  }, [selectedWallMaterialId]);

  // -------------------------------------------------------------------------
  // 6. TAP TO PLACE / SELECT INTERACTION
  // -------------------------------------------------------------------------
  const handlePointerDown = (e: React.PointerEvent) => {
    if (!containerRef.current || !cameraRef.current) return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.current.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);

    // If tapping an existing piece
    if (furnitureGroupRef.current) {
      const intersects = raycaster.current.intersectObjects(
        furnitureGroupRef.current.children,
        true
      );
      if (intersects.length > 0) {
        let current: THREE.Object3D | null = intersects[0].object;
        while (current && !current.userData?.instanceId && current.parent) {
          current = current.parent;
        }
        if (current && current.userData?.instanceId) {
          onSelectFurniture(current.userData.instanceId);
          return;
        }
      }
    }

    // If in placement mode, raycast against floor plane
    if (isPlacementMode) {
      const hitPoint = new THREE.Vector3();
      const didHit = raycaster.current.ray.intersectPlane(floorPlane.current, hitPoint);
      if (didHit) {
        // Clamp reasonable placement radius around camera
        const clampedX = Math.max(-3.5, Math.min(3.5, hitPoint.x));
        const clampedZ = Math.max(-4.5, Math.min(-0.4, hitPoint.z));
        onPlaceAtSurface([clampedX, 0, clampedZ]);
        return;
      }
    }

    // Deselect if tapping empty space
    onSelectFurniture(null);
  };

  // Pointer move updates the placement reticle along floor
  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPlacementMode || !containerRef.current || !cameraRef.current || !reticleRef.current)
      return;

    const rect = containerRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.current.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
    const hitPoint = new THREE.Vector3();
    const didHit = raycaster.current.ray.intersectPlane(floorPlane.current, hitPoint);
    if (didHit) {
      reticleRef.current.position.set(hitPoint.x, 0.002, hitPoint.z);
    }
  };

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      className="relative w-full h-full overflow-hidden bg-black select-none touch-none"
    >
      {/* Real-world Camera Video Feed */}
      {!usePhotoFeed && (
        <video
          ref={videoRef}
          playsInline
          autoPlay
          muted
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      {/* Uploaded Room Photo Fallback View */}
      {usePhotoFeed && (
        <img
          src={usePhotoFeed}
          alt="Room space"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
      )}

      {/* Camera Access State Banners if needed */}
      {cameraPermission === "denied" && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-[#07080E]/90 text-center space-y-4">
          <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#96674C]">
            CAMERA ACCESS IS OFF
          </span>
          <h3 className="font-serif text-3xl text-[#E8E3DA] font-light max-w-sm">
            Enable Camera to View Your Space.
          </h3>
          <p className="text-xs text-[#8C8B88] max-w-md leading-relaxed">
            VÉRO needs your camera to calibrate physical floor coordinates and preview furniture at true scale.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={startCamera}
              className="py-3 px-6 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-widest uppercase font-medium hover:bg-white transition-all cursor-pointer"
            >
              ALLOW CAMERA →
            </button>
          </div>
        </div>
      )}

      {cameraPermission === "unsupported" && !usePhotoFeed && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center p-6 bg-[#07080E]/95 text-center space-y-4">
          <span className="text-[0.625rem] tracking-[0.28em] font-mono uppercase text-[#96674C]">
            SPATIAL CAMERA CALIBRATION
          </span>
          <h3 className="font-serif text-3xl text-[#E8E3DA] font-light max-w-sm">
            Camera Not Available in Current Context.
          </h3>
          <p className="text-xs text-[#8C8B88] max-w-md leading-relaxed">
            {errorMessage || "You can preview spatial furniture over an uploaded room photograph or continue in the 3D Showroom."}
          </p>
        </div>
      )}

      {/* Surface Found & Real-world Scale Telemetry */}
      <div className="absolute top-4 left-4 z-20 pointer-events-none flex flex-col gap-1.5">
        <div className="flex items-center gap-2 bg-[#07080E]/75 backdrop-blur-md px-3 py-1.5 border border-white/10 text-[0.5625rem] tracking-[0.2em] font-mono text-[#D1C5B1] uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>REAL-TIME SPATIAL RUNTIME • 1.0M REAL SCALE</span>
        </div>
        {selectedWallMaterialId && (
          <div className="bg-[#07080E]/75 backdrop-blur-md px-3 py-1 border border-white/10 text-[0.5rem] tracking-widest font-mono text-[#96674C] uppercase">
            WALL PREVIEW: {WALL_MATERIALS.find((m) => m.id === selectedWallMaterialId)?.name}
          </div>
        )}
      </div>

      {/* Placement Prompt */}
      {isPlacementMode && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 pointer-events-none bg-[#07080E]/85 backdrop-blur-md px-4 py-2 border border-[#E8E3DA]/20 text-[0.5625rem] tracking-[0.24em] font-mono text-[#E8E3DA] uppercase shadow-2xl">
          TAP THE FLOOR MARKER TO PLACE {selectedPieceTypeToPlace?.toUpperCase() || "OBJECT"}
        </div>
      )}
    </div>
  );
};

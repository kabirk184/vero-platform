"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { ARVideoAsset } from "@/types/ar-video";
import { ARCapabilities } from "./use-ar-capabilities";
import {
  Maximize2,
  Minimize2,
  RotateCw,
  Sparkles,
  Camera,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Compass,
  Move3d,
  Layers,
  Info,
  Shield,
  ArrowRight,
  RefreshCw,
} from "lucide-react";

export type ARTrackingStatus =
  | "INITIALIZING"
  | "READY"
  | "SEARCHING_FOR_SURFACE"
  | "SURFACE_FOUND"
  | "OBJECT_PLACED"
  | "TRACKING_LOST"
  | "AR_NOT_SUPPORTED"
  | "PERMISSION_REQUIRED"
  | "SESSION_ACTIVE"
  | "ERROR";

interface ModelViewerElement extends HTMLElement {
  activateAR?: () => Promise<void>;
  canActivateAR?: boolean;
  dismissPoster?: () => void;
  resetTurntableRotation?: () => void;
  cameraOrbit?: string;
  cameraTarget?: string;
  jumpCameraToGoal?: () => void;
  getDimensions?: () => { x: number; y: number; z: number };
}

interface ARVideoViewerProps {
  asset: ARVideoAsset;
  capabilities: ARCapabilities;
  isScriptLoaded: boolean;
  onStatusChange?: (status: ARTrackingStatus) => void;
}

export const ARVideoViewer: React.FC<ARVideoViewerProps> = ({
  asset,
  capabilities,
  isScriptLoaded,
  onStatusChange,
}) => {
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [arStatus, setArStatus] = useState<ARTrackingStatus>("INITIALIZING");
  const [modelLoaded, setModelLoaded] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [autoRotate, setAutoRotate] = useState(true);
  const [statusDetail, setStatusDetail] = useState<string>("Initializing architectural 3D viewport...");
  const [inActiveARSession, setInActiveARSession] = useState(false);
  const [showPreLaunchModal, setShowPreLaunchModal] = useState(false);

  // Respect system prefers-reduced-motion
  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mediaQuery.matches) {
        setAutoRotate(false);
      }
      const handleChange = (e: MediaQueryListEvent) => {
        if (e.matches) setAutoRotate(false);
      };
      mediaQuery.addEventListener?.("change", handleChange);
      return () => mediaQuery.removeEventListener?.("change", handleChange);
    }
  }, []);

  // Update status internally and bubble up
  const updateStatus = useCallback(
    (status: ARTrackingStatus, detail?: string) => {
      setArStatus(status);
      if (detail) setStatusDetail(detail);
      if (onStatusChange) onStatusChange(status);
    },
    [onStatusChange]
  );

  // Manual retry handler to recover from transient network failures or decode errors
  const handleRetryLoad = useCallback(() => {
    setArStatus("INITIALIZING");
    setModelLoaded(false);
    setLoadProgress(0);
    updateStatus("INITIALIZING", `Calibrating 3D geometry for ${asset.name}...`);
    const viewer = viewerRef.current;
    if (viewer) {
      const currentSrc = asset.glbUrl;
      viewer.removeAttribute("src");
      setTimeout(() => {
        viewer.setAttribute("src", currentSrc);
      }, 60);
    }
  }, [asset.glbUrl, asset.name, updateStatus]);

  // Model Viewer event listeners binding
  useEffect(() => {
    const viewer = viewerRef.current;
    if (!viewer || !isScriptLoaded) return;

    const handleLoad = () => {
      setModelLoaded(true);
      updateStatus("READY", `${asset.name} loaded. Rendered at the scale embedded in the 3D asset.`);
    };

    const handleProgress = (event: Event) => {
      const customEvent = event as CustomEvent<{ totalProgress: number }>;
      const progress = Math.round((customEvent.detail?.totalProgress || 0) * 100);
      setLoadProgress(progress);
    };

    const handleError = (error: Event) => {
      console.error("model-viewer error:", error);
      updateStatus("ERROR", `Failed to decode 3D geometry for ${asset.name}. Verify GLB asset path.`);
    };

    const handleARStatus = (event: Event) => {
      const customEvent = event as CustomEvent<{ status: string }>;
      const rawStatus = customEvent.detail?.status;

      switch (rawStatus) {
        case "not-presenting":
          setInActiveARSession(false);
          updateStatus("READY", "AR session concluded. Returned to 3D studio view.");
          break;
        case "session-started":
          setInActiveARSession(true);
          updateStatus("SESSION_ACTIVE", "Live camera active. Scan floor surface to lock anchor.");
          break;
        case "object-placed":
          setInActiveARSession(true);
          updateStatus("OBJECT_PLACED", `${asset.name} anchored to real floor. Drag to move, twist to rotate.`);
          break;
        case "failed":
          setInActiveARSession(false);
          updateStatus("ERROR", "AR session failed to start or camera access was declined.");
          break;
        default:
          break;
      }
    };

    const handleARTracking = (event: Event) => {
      const customEvent = event as CustomEvent<{ status: string }>;
      const tracking = customEvent.detail?.status;

      // Official ARTracking values: 'tracking' | 'not-tracking' (ARRenderer.ts)
      if (tracking === "tracking") {
        updateStatus("SURFACE_FOUND", "Floor plane detected. Tap screen to place furniture.");
      } else if (tracking === "not-tracking") {
        updateStatus("TRACKING_LOST", "Tracking lost. Move camera slowly across floor textures.");
      }
    };

    // Quick Look / Scene Viewer return handling via focus/visibilitychange
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && inActiveARSession) {
        // When user returns from native Quick Look or Scene Viewer
        setTimeout(() => {
          setInActiveARSession(false);
          updateStatus("READY", `Returned from AR session. ${asset.name} configuration preserved.`);
        }, 500);
      }
    };

    viewer.addEventListener("load", handleLoad);
    viewer.addEventListener("progress", handleProgress);
    viewer.addEventListener("error", handleError);
    viewer.addEventListener("ar-status", handleARStatus);
    viewer.addEventListener("ar-tracking", handleARTracking);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      viewer.removeEventListener("load", handleLoad);
      viewer.removeEventListener("progress", handleProgress);
      viewer.removeEventListener("error", handleError);
      viewer.removeEventListener("ar-status", handleARStatus);
      viewer.removeEventListener("ar-tracking", handleARTracking);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isScriptLoaded, inActiveARSession, updateStatus, asset.name]);

  // Handle AR Activation
  const handleLaunchAR = async () => {
    const viewer = viewerRef.current;
    if (!viewer) return;

    if (!capabilities.canActivateAR && !capabilities.isMobileOrTablet) {
      updateStatus(
        "AR_NOT_SUPPORTED",
        "Mobile device required for genuine camera AR (WebXR, Scene Viewer, or Quick Look)."
      );
      return;
    }

    try {
      setShowPreLaunchModal(false);
      updateStatus("SEARCHING_FOR_SURFACE", `Initiating ${capabilities.nativePlatformLabel}...`);
      if (typeof viewer.activateAR === "function") {
        await viewer.activateAR();
      }
    } catch (err) {
      console.warn("AR launch error:", err);
      updateStatus("ERROR", "Could not start camera AR session on this device.");
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  const getStatusBadge = () => {
    switch (arStatus) {
      case "READY":
        return { color: "text-[#D1C5B1] border-white/10 bg-[#111216]/80", label: "STUDIO 3D READY" };
      case "SESSION_ACTIVE":
      case "SURFACE_FOUND":
      case "OBJECT_PLACED":
        return { color: "text-emerald-400 border-emerald-500/30 bg-emerald-950/40", label: "LIVE CAMERA AR" };
      case "SEARCHING_FOR_SURFACE":
        return { color: "text-amber-300 border-amber-500/30 bg-amber-950/40", label: "SCANNING FLOOR" };
      case "TRACKING_LOST":
      case "PERMISSION_REQUIRED":
        return { color: "text-rose-300 border-rose-500/30 bg-rose-950/40", label: "TRACKING LOST" };
      case "AR_NOT_SUPPORTED":
        return { color: "text-[#8C8B88] border-white/10 bg-[#111216]/60", label: "MOBILE REQUIRED FOR AR" };
      case "ERROR":
        return { color: "text-rose-400 border-rose-500/40 bg-rose-950/40", label: "ASSET DECODE ERROR" };
      default:
        return { color: "text-[#D1C5B1] border-white/10 bg-[#111216]/80", label: "CALIBRATING" };
    }
  };

  const badge = getStatusBadge();

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[480px] md:min-h-[580px] lg:min-h-[640px] flex flex-col bg-[#07080E] border border-white/10 overflow-hidden select-none"
    >
      {/* Top Architectural HUD overlay */}
      <div className="absolute top-0 left-0 right-0 z-20 p-4 md:p-6 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-3 pointer-events-auto">
          <div className="w-2 h-2 rounded-full bg-[#96674C] animate-pulse" />
          <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#E8E3DA]">
            AR VIDEO · LIVE RUNTIME
          </span>
          <span className="hidden sm:inline-block text-[0.625rem] font-mono text-[#8C8B88]">/</span>
          <span className={`px-2.5 py-0.5 text-[0.5625rem] font-mono tracking-widest uppercase border ${badge.color}`}>
            {badge.label}
          </span>
        </div>

        {/* Viewport Action Controls */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            title={autoRotate ? "Pause Turntable" : "Start Turntable"}
            className={`p-2 border rounded-none transition-all cursor-pointer ${
              autoRotate
                ? "bg-white/10 border-white/30 text-[#E8E3DA]"
                : "bg-[#07080E]/80 border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] hover:border-white/20"
            }`}
          >
            <RotateCw className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen Viewport"}
            className="p-2 bg-[#07080E]/80 border border-white/10 text-[#8C8B88] hover:text-[#E8E3DA] hover:border-white/20 transition-all cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Model Viewer Container */}
      <div className="relative flex-1 w-full h-full flex items-center justify-center bg-radial from-[#12141C] to-[#07080E]">
        {/* Architectural floor grid line */}
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(to_right,#e8e3da08_1px,transparent_1px),linear-gradient(to_bottom,#e8e3da08_1px,transparent_1px)] bg-[size:40px_40px]" />

        {isScriptLoaded ? (
          <model-viewer
            ref={viewerRef}
            src={asset.glbUrl}
            {...(asset.usdzUrl ? { "ios-src": asset.usdzUrl } : {})}
            alt={`${asset.name} - Architectural 3D Asset`}
            ar
            ar-modes="webxr scene-viewer quick-look"
            camera-controls
            touch-action="pan-y"
            ar-scale="auto"
            ar-placement={asset.placement || "floor"}
            xr-environment
            tone-mapping="neutral"
            auto-rotate={autoRotate}
            rotation-per-second="14deg"
            shadow-intensity="1.0"
            shadow-softness="0.9"
            exposure="1.0"
            camera-orbit="0deg 75deg 105%"
            min-camera-orbit="auto auto 45%"
            max-camera-orbit="auto 92% 220%"
            field-of-view="35deg"
            interpolation-decay="150"
            interaction-prompt="auto"
            loading="eager"
            reveal="auto"
            style={{
              width: "100%",
              height: "100%",
              backgroundColor: "transparent",
              outline: "none",
            }}
          >
            {/* Custom AR Slot button overridden by our custom thumb-friendly bar below */}
            <button slot="ar-button" id="model-viewer-native-ar-button" className="hidden" aria-hidden="true" />
          </model-viewer>
        ) : (
          <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
            <div className="w-6 h-6 border-2 border-[#96674C] border-t-transparent rounded-full animate-spin" />
            <span className="text-xs font-mono tracking-[0.24em] uppercase text-[#8C8B88]">
              Loading Google Model-Viewer 4.3.1 Engine...
            </span>
          </div>
        )}

        {/* Loading Progress Bar */}
        {!modelLoaded && isScriptLoaded && arStatus !== "ERROR" && (
          <div className="absolute inset-0 bg-[#07080E]/75 backdrop-blur-xs flex flex-col items-center justify-center gap-4 z-10">
            <div className="w-48 h-[2px] bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#E8E3DA] transition-all duration-300"
                style={{ width: `${Math.max(loadProgress, 15)}%` }}
              />
            </div>
            <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#8C8B88]">
              Calibrating Mesh Geometry ({loadProgress}%)
            </span>
          </div>
        )}

        {/* Model Error Recovery State Overlay */}
        {arStatus === "ERROR" && (
          <div className="absolute inset-0 bg-[#07080E]/90 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center z-20 animate-in fade-in duration-300">
            <div className="max-w-md w-full bg-[#0B0C10] border border-rose-500/30 p-6 space-y-4">
              <div className="w-10 h-10 mx-auto rounded-full bg-rose-950/50 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <AlertCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1.5">
                <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-rose-400 block">
                  GEOMETRY CALIBRATION FAILED
                </span>
                <h4 className="text-lg font-serif text-[#E8E3DA] font-light">
                  Unable to Decode 3D Asset
                </h4>
                <p className="text-xs text-[#8C8B88] font-mono leading-relaxed">
                  {statusDetail}
                </p>
              </div>
              <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                <button
                  onClick={handleRetryLoad}
                  className="w-full py-2.5 px-4 bg-[#E8E3DA] hover:bg-white text-[#07080E] text-xs font-mono tracking-widest uppercase font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  RETRY CALIBRATION
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Live WebXR In-Session Minimal HUD (Only shown if WebXR session is active in DOM) */}
        {inActiveARSession && (
          <div className="absolute bottom-6 left-6 right-6 z-30 pointer-events-none flex flex-col items-center gap-2 animate-in fade-in duration-300">
            <div className="px-4 py-2 bg-[#07080E]/90 border border-white/15 backdrop-blur-md flex items-center gap-3 text-xs font-mono text-[#E8E3DA]">
              <Move3d className="w-4 h-4 text-[#96674C]" />
              <span>1 finger drag to move · 2 fingers twist to rotate · scale embedded in asset</span>
            </div>
          </div>
        )}
      </div>

      {/* Pre-Launch Quiet Luxury Instruction Modal */}
      {showPreLaunchModal && (
        <div className="absolute inset-0 z-40 bg-[#07080E]/90 backdrop-blur-md p-6 flex flex-col justify-between animate-in fade-in duration-200">
          <div className="space-y-6 max-w-md mx-auto w-full pt-4">
            <div className="space-y-2">
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
                {capabilities.nativePlatformLabel}
              </span>
              <h3 className="text-2xl font-serif font-light text-[#E8E3DA]">
                Place in Your Space
              </h3>
              <p className="text-xs text-[#8C8B88] font-sans leading-relaxed">
                Experience this piece at true scale. The {asset.name} is anchored to the detected floor and preserves authentic architectural dimensions.
              </p>
            </div>

            {/* Real Gesture Guide */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="p-3 bg-[#0B0C10] border border-white/5 flex items-start gap-3">
                <span className="text-xs font-mono text-[#96674C] font-semibold">01</span>
                <div>
                  <span className="text-xs font-mono text-[#E8E3DA] block">FLOOR DETECTION</span>
                  <span className="text-[0.625rem] font-mono text-[#8C8B88]">
                    {capabilities.instructions.placement}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-[#0B0C10] border border-white/5 flex items-start gap-3">
                <span className="text-xs font-mono text-[#96674C] font-semibold">02</span>
                <div>
                  <span className="text-xs font-mono text-[#E8E3DA] block">MOVE &amp; ROTATE</span>
                  <span className="text-[0.625rem] font-mono text-[#8C8B88]">
                    {capabilities.instructions.manipulation}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-[#0B0C10] border border-white/5 flex items-start gap-3">
                <span className="text-xs font-mono text-[#96674C] font-semibold">03</span>
                <div>
                  <span className="text-xs font-mono text-[#E8E3DA] block">REAL SCALE</span>
                  <span className="text-[0.625rem] font-mono text-[#8C8B88]">
                    {capabilities.instructions.scale}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="max-w-md mx-auto w-full space-y-2 pt-4 border-t border-white/10">
            <button
              onClick={handleLaunchAR}
              className="w-full py-3.5 bg-[#E8E3DA] hover:bg-white text-[#07080E] text-xs font-mono tracking-[0.26em] uppercase font-semibold transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Camera className="w-4 h-4" />
              ENTER AR →
            </button>
            <button
              onClick={() => setShowPreLaunchModal(false)}
              className="w-full py-2.5 bg-transparent border border-white/10 hover:border-white/25 text-xs font-mono tracking-[0.2em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-all cursor-pointer"
            >
              RETURN TO 3D VIEW
            </button>
          </div>
        </div>
      )}

      {/* Bottom Floating Control / Trigger Deck */}
      <div className="p-4 md:p-6 bg-[#0B0C10] border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 z-20">
        {/* Status text readout */}
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C]">
              PLACEMENT &amp; SCALE PROTOCOL
            </span>
            <span className="text-[0.625rem] font-mono text-[#8C8B88]">
              · Floor Anchored · {asset.verification.dimensionsVerified ? "Verified 1:1 Scale" : "Asset-Embedded Mesh Scale"}
            </span>
          </div>
          <p className="text-xs font-mono text-[#D1C5B1] leading-relaxed line-clamp-1">
            {statusDetail}
          </p>
        </div>

        {/* Action Button: Live AR on Mobile / Desktop Notice */}
        <div className="shrink-0 flex items-center gap-3">
          {capabilities.canActivateAR || capabilities.isMobileOrTablet ? (
            <button
              onClick={() => setShowPreLaunchModal(true)}
              className="w-full sm:w-auto px-6 py-3 bg-[#E8E3DA] text-[#07080E] hover:bg-white text-xs font-mono tracking-[0.26em] uppercase font-semibold transition-all duration-300 flex items-center justify-center gap-2.5 cursor-pointer shadow-lg active:scale-95"
            >
              <Camera className="w-4 h-4 text-[#07080E]" />
              PLACE IN YOUR SPACE →
            </button>
          ) : (
            <div className="px-4 py-2.5 bg-[#111216] border border-white/10 flex items-center gap-2.5">
              <Smartphone className="w-4 h-4 text-[#96674C]" />
              <div className="text-left">
                <span className="text-[0.625rem] font-mono tracking-[0.22em] uppercase text-[#E8E3DA] block">
                  AR EXPERIENCE
                </span>
                <span className="text-[0.5625rem] font-mono text-[#8C8B88] block">
                  Open VÉRO on a compatible mobile device to place this piece in your space
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

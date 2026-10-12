"use client";

import { useEffect, useState } from "react";

export type ARModePathway = "webxr" | "scene-viewer" | "quick-look" | "none";

export interface ARCapabilities {
  isChecking: boolean;
  canActivateAR: boolean;
  supportedPathway: ARModePathway;
  isIOS: boolean;
  isAndroid: boolean;
  isMobileOrTablet: boolean;
  isSecureContext: boolean;
  webXRFeatureDetected: boolean;
  recommendation: string;
  nativePlatformLabel: string;
  instructions: {
    placement: string;
    manipulation: string;
    scale: string;
  };
}

export function useARCapabilities(): ARCapabilities {
  const [capabilities, setCapabilities] = useState<ARCapabilities>({
    isChecking: true,
    canActivateAR: false,
    supportedPathway: "none",
    isIOS: false,
    isAndroid: false,
    isMobileOrTablet: false,
    isSecureContext: true,
    webXRFeatureDetected: false,
    recommendation: "Checking hardware capabilities...",
    nativePlatformLabel: "3D Viewport",
    instructions: {
      placement: "Aim device at open floor",
      manipulation: "Drag with 1 finger to move · 2 fingers to rotate",
      scale: "Rendered at the scale embedded in the 3D asset.",
    },
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof navigator === "undefined") return;

    const ua = navigator.userAgent || navigator.vendor || (window as unknown as { opera?: string }).opera || "";
    const isIOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isMobileOrTablet = isIOS || isAndroid || /Mobi|Android|Tablet|iPad/i.test(ua);
    const isSecureContext = window.isSecureContext ?? (window.location.protocol === "https:" || window.location.hostname === "localhost");

    // Capability detection check
    const checkCapabilities = async () => {
      let webXRSupported = false;
      let pathway: ARModePathway = "none";
      let canAR = false;
      let recommendation = "";
      let nativePlatformLabel = "3D Viewport";
      let instructions = {
        placement: "Rotate 3D view with mouse or touch",
        manipulation: "Orbit camera around sofa",
        scale: "Rendered at the scale embedded in the 3D asset.",
      };

      // 1. Check WebXR immersive-ar session support
      if ("xr" in navigator && navigator.xr && typeof navigator.xr.isSessionSupported === "function") {
        try {
          webXRSupported = await navigator.xr.isSessionSupported("immersive-ar");
        } catch {
          webXRSupported = false;
        }
      }

      // Determine honest pathway priority (WebXR -> Scene Viewer -> Quick Look)
      if (isIOS) {
        // iOS Safari / WebKit Quick Look support via rel="ar" or model-viewer USDZ bridge
        const tempAnchor = document.createElement("a");
        const quickLookSupported = tempAnchor.relList && tempAnchor.relList.supports && tempAnchor.relList.supports("ar");
        if (quickLookSupported || isIOS) {
          pathway = "quick-look";
          canAR = true;
          nativePlatformLabel = "Apple AR Quick Look";
          recommendation = "Native Apple AR Quick Look active. Placement and rotation handled directly by iOS ARKit.";
          instructions = {
            placement: "Scan floor until sofa appears at 1:1 scale",
            manipulation: "Drag to move across room · 2-finger twist to rotate",
            scale: "Rendered at the scale embedded in the 3D asset (verify on device).",
          };
        }
      } else if (isAndroid) {
        if (webXRSupported) {
          pathway = "webxr";
          canAR = true;
          nativePlatformLabel = "Google WebXR Camera AR";
          recommendation = "WebXR immersive camera AR active. Live surface anchoring with touch gesture manipulation.";
          instructions = {
            placement: "Point camera at floor until surface reticle locks",
            manipulation: "1 finger to move across floor · 2 fingers to rotate",
            scale: "Rendered at the scale embedded in the 3D asset.",
          };
        } else {
          // Android Scene Viewer fallback via Google Play Services for AR (ARCore) intent
          pathway = "scene-viewer";
          canAR = true;
          nativePlatformLabel = "Google Scene Viewer (ARCore)";
          recommendation = "Google Scene Viewer active. Native ARCore controls will manage placement and rotation.";
          instructions = {
            placement: "Scan open floor with Android device",
            manipulation: "Drag object to reposition · 2-finger twist to turn",
            scale: "Rendered at the scale embedded in the 3D asset.",
          };
        }
      } else if (webXRSupported) {
        pathway = "webxr";
        canAR = true;
        nativePlatformLabel = "WebXR Spatial AR";
        recommendation = "WebXR headset or spatial computing device detected.";
        instructions = {
          placement: "Select floor plane to drop piece",
          manipulation: "Spatial ray / pinch gesture to reposition",
          scale: "Rendered at the scale embedded in the 3D asset.",
        };
      } else {
        pathway = "none";
        canAR = false;
        nativePlatformLabel = "Desktop 3D Studio";
        recommendation = "Desktop preview active. Open VÉRO on a compatible mobile device to place this piece in your space.";
        instructions = {
          placement: "Click and drag to rotate in 3D",
          manipulation: "Scroll wheel to zoom in / out",
          scale: "Rendered at the scale embedded in the 3D asset.",
        };
      }

      setCapabilities({
        isChecking: false,
        canActivateAR: canAR,
        supportedPathway: pathway,
        isIOS,
        isAndroid,
        isMobileOrTablet,
        isSecureContext,
        webXRFeatureDetected: webXRSupported,
        recommendation,
        nativePlatformLabel,
        instructions,
      });
    };

    checkCapabilities();
  }, []);

  return capabilities;
}

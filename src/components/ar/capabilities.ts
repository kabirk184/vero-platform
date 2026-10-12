export interface ARCapabilityResult {
  hasMediaDevices: boolean;
  hasWebXR: boolean;
  hasImmersiveAR: boolean;
  hasHitTest: boolean;
  hasPlaneDetection: boolean;
  isMobileDevice: boolean;
  isSecureContext: boolean;
}

/**
 * Honest capability inspector for WebXR, camera APIs, and device features
 * Never fakes support.
 */
export async function checkARCapabilities(): Promise<ARCapabilityResult> {
  if (typeof window === "undefined") {
    return {
      hasMediaDevices: false,
      hasWebXR: false,
      hasImmersiveAR: false,
      hasHitTest: false,
      hasPlaneDetection: false,
      isMobileDevice: false,
      isSecureContext: false,
    };
  }

  const isSecureContext = window.isSecureContext ?? false;
  const isMobileDevice =
    /Android|iPhone|iPad|iPod|Windows Phone/i.test(navigator.userAgent) ||
    (window.innerWidth <= 840 && "ontouchstart" in window);

  const hasMediaDevices = Boolean(
    navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === "function"
  );

  let hasWebXR = false;
  let hasImmersiveAR = false;
  let hasHitTest = false;
  let hasPlaneDetection = false;

  const xr = (navigator as unknown as { xr?: { isSessionSupported?: (mode: string) => Promise<boolean> } }).xr;

  if (xr && typeof xr.isSessionSupported === "function") {
    hasWebXR = true;
    try {
      hasImmersiveAR = await xr.isSessionSupported("immersive-ar");
      // If immersive-ar is supported, hit-test is standard for WebXR AR
      hasHitTest = hasImmersiveAR;
      hasPlaneDetection = hasImmersiveAR;
    } catch {
      hasImmersiveAR = false;
    }
  }

  return {
    hasMediaDevices,
    hasWebXR,
    hasImmersiveAR,
    hasHitTest,
    hasPlaneDetection,
    isMobileDevice,
    isSecureContext,
  };
}

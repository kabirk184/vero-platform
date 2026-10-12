import { PlacedFurniture, MaterialOption } from "../studio/types";

export interface ARSurfaceHit {
  type: "floor" | "wall" | "table";
  position: [number, number, number];
  normal: [number, number, number];
  distance: number;
}

export type ARTrackingStatus =
  | "initializing"
  | "searching-surfaces"
  | "floor-detected"
  | "wall-detected"
  | "tracking-lost"
  | "ready";

export interface ARSessionConfig {
  mode: "webxr" | "camera-spatial" | "photo-fallback";
  lightEstimation: boolean;
  depthSensing: boolean;
}

/**
 * Portable spatial adapter interface
 * Enables WebXR in browser today, and native ARKit / ARCore in the future without changing product logic.
 */
export interface ISpatialAdapter {
  startSession(videoElement?: HTMLVideoElement): Promise<boolean>;
  endSession(): Promise<void>;
  hitTest(normalizedX: number, normalizedY: number): Promise<ARSurfaceHit | null>;
  getTrackingStatus(): ARTrackingStatus;
  recalibrate(): void;
}

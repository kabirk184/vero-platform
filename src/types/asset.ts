/**
 * VÉRO 3D Asset Ecosystem Types
 * Extends the existing VÉRO spatial architecture with complete legal,
 * WebGL performance, coordinate normalization, and real-device AR verification metadata.
 */

export type AssetCategory =
  | "sofa"
  | "lounge-chair"
  | "dining-chair"
  | "dining-table"
  | "coffee-table"
  | "side-table"
  | "bed"
  | "cabinet"
  | "shelving"
  | "desk"
  | "floor-lamp"
  | "table-lamp"
  | "pendant"
  | "ceiling-light"
  | "rug"
  | "mirror"
  | "plant"
  | "vase"
  | "decor-object";

export type AssetFamily = "furniture" | "lighting" | "decor";

export type LicenseType =
  | "CC0"
  | "CC-BY-4.0"
  | "Public Domain"
  | "Custom Commercial"
  | "VÉRO Proprietary Studio Mesh"
  | "Unverified";

export interface AssetLicense {
  type: LicenseType;
  source: string;
  creator: string;
  sourceUrl: string;
  licenseUrl?: string;
  downloadDate: string;
  commercialUse: boolean;
  redistribution: boolean;
  attributionRequired: boolean;
  attributionText?: string;
}

export interface AssetDimensions {
  widthMm: number;
  heightMm: number;
  depthMm: number;
  isVerified: boolean;
  verificationSource?: string;
}

export type PerformanceTier = "LIGHT" | "MODERATE" | "HEAVY";

export interface AssetPerformance {
  triangleCount: number;
  meshCount: number;
  materialCount: number;
  textureCount: number;
  textureMemoryMb: number;
  fileSizeBytes: number;
  tier: PerformanceTier;
  lodAvailable?: {
    high: boolean;
    medium: boolean;
    low: boolean;
  };
}

export interface AssetTransforms {
  scaleFactorToMeters: number; // e.g. 0.001 if source was in mm, 1 if meters
  upAxis: "Y" | "Z";
  groundContactOffsetMeters: number; // Y offset to guarantee exact floor contact (no floating, no sinking)
  pivotPoint: "bottom-center" | "geometric-center";
}

export type VerificationStatus = "verified" | "needs-review" | "rejected" | "unverified";

export type ARDeviceTestStatus = "PASS" | "FAIL" | "UNTESTED" | "NEEDS REVIEW";

export interface ARCompatibilityRecord {
  webglValidated: boolean;
  webglStatus: "PASS" | "FAIL" | "UNTESTED";
  arReady: boolean;
  arStatus: "PASS" | "FAIL" | "UNTESTED" | "NEEDS REVIEW";
  testedDevices?: {
    device: string;
    os: string;
    browser: string;
    date: string;
    camera: "PASS" | "FAIL";
    surfaceDetection: "PASS" | "FAIL" | "UNSUPPORTED";
    placement: "PASS" | "FAIL";
    scale: "PASS" | "FAIL";
    rotation: "PASS" | "FAIL";
    tracking: "PASS" | "FAIL";
    performance: "PASS" | "FAIL";
    notes?: string;
  }[];
}

export interface Furniture3DAsset {
  id: string; // Stable ID: e.g. 'vero-sofa-001', 'vero-lounge-004'
  name: string;
  family: AssetFamily;
  category: AssetCategory;
  designer: string;
  description: string;
  modelUrl: string; // glb path or procedural mesh identifier
  thumbnailUrl: string;
  dimensions: AssetDimensions;
  transforms: AssetTransforms;
  license: AssetLicense;
  performance: AssetPerformance;
  compatibility: ARCompatibilityRecord;
  materials: {
    id: string;
    name: string;
    kind: "fabric" | "wood" | "metal" | "stone" | "glass" | "ceramic";
    colorHex: string;
    roughness: number;
    metalness: number;
  }[];
  tags: string[];
  isEssentialsDemo: boolean; // Flag for the curated VÉRO AR Essentials demo subset
  status: VerificationStatus;
}

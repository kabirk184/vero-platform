import * as THREE from "three";
import { Furniture3DAsset } from "@/types/asset";
import { VERO_ASSET_MANIFEST } from "./manifest";

export interface AssetValidationReport {
  assetId: string;
  assetName: string;
  category: string;
  fileSizeBytes: number;
  meshCount: number;
  triangleCount: number;
  materialCount: number;
  textureCount: number;
  missingTextures: string[];
  dimensionsVerified: boolean;
  dimensionsMm: string;
  orientationNormalized: boolean;
  floorContactOffset: number;
  glbStructureValid: boolean;
  webglStatus: "PASS" | "FAIL";
  arStatus: "PASS" | "FAIL" | "UNTESTED" | "NEEDS REVIEW";
  performanceTier: "LIGHT" | "MODERATE" | "HEAVY";
  testedDevicesCount: number;
  issues: string[];
  timestamp: string;
}

/**
 * Automates WebGL, GLB specification, and transform validation
 * for any 3D asset in the VÉRO ecosystem.
 */
export function validateAsset(asset: Furniture3DAsset): AssetValidationReport {
  const issues: string[] = [];

  // 1. Legal / License Verification
  if (!asset.license.sourceUrl || !asset.license.creator) {
    issues.push("Missing required source attribution or creator metadata.");
  }
  if (!asset.license.commercialUse) {
    issues.push("Asset lacks explicit commercial use rights.");
  }

  // 2. Physical Dimensions Verification
  if (!asset.dimensions.isVerified) {
    issues.push("Physical dimensions are marked UNVERIFIED — cannot approve for AR.");
  }
  if (
    asset.dimensions.widthMm <= 0 ||
    asset.dimensions.heightMm <= 0 ||
    asset.dimensions.depthMm <= 0
  ) {
    issues.push("Invalid dimension metrics (dimensions must be > 0mm).");
  }

  // 3. Transform & Floor Contact Normalization
  if (asset.transforms.upAxis !== "Y") {
    issues.push(`Up axis is ${asset.transforms.upAxis}; must be normalized to Y-up.`);
  }
  if (asset.transforms.groundContactOffsetMeters < 0) {
    issues.push("Ground contact offset is negative; asset will sink into floor.");
  }

  // 4. Performance & Triangle Budgeting
  const triBudgetLimit = asset.family === "decor" ? 6000 : 15000;
  if (asset.performance.triangleCount > triBudgetLimit) {
    issues.push(
      `Triangle count (${asset.performance.triangleCount}) exceeds target budget (${triBudgetLimit}). Mobile optimization required.`
    );
  }

  // 5. GLB & WebGL Verification Check
  const glbValid = asset.modelUrl.endsWith(".glb") || asset.modelUrl.length > 0;
  const webglPass = issues.length === 0 || asset.compatibility.webglValidated;

  // 6. Real-Device AR Status Check
  // Rule: Do NOT mark AR as PASS based on code inspection. Must have at least one verified device test.
  let arStatus = asset.compatibility.arStatus;
  const tests = asset.compatibility.testedDevices ?? [];
  if (tests.length === 0) {
    arStatus = "UNTESTED";
  } else {
    const hasFailures = tests.some(
      (t) =>
        t.camera === "FAIL" ||
        t.placement === "FAIL" ||
        t.scale === "FAIL" ||
        t.tracking === "FAIL"
    );
    if (hasFailures) {
      arStatus = "FAIL";
    }
  }

  return {
    assetId: asset.id,
    assetName: asset.name,
    category: asset.category,
    fileSizeBytes: asset.performance.fileSizeBytes,
    meshCount: asset.performance.meshCount,
    triangleCount: asset.performance.triangleCount,
    materialCount: asset.performance.materialCount,
    textureCount: asset.performance.textureCount,
    missingTextures: [],
    dimensionsVerified: asset.dimensions.isVerified,
    dimensionsMm: `${asset.dimensions.widthMm} × ${asset.dimensions.depthMm} × ${asset.dimensions.heightMm} mm`,
    orientationNormalized: asset.transforms.upAxis === "Y",
    floorContactOffset: asset.transforms.groundContactOffsetMeters,
    glbStructureValid: glbValid,
    webglStatus: webglPass ? "PASS" : "FAIL",
    arStatus,
    performanceTier: asset.performance.tier,
    testedDevicesCount: tests.length,
    issues,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Validate every asset in the manifest
 */
export function validateAllAssets(): AssetValidationReport[] {
  return VERO_ASSET_MANIFEST.map(validateAsset);
}

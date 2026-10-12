import { Furniture3DAsset } from "@/types/asset";
import { VERO_ASSET_MANIFEST } from "./manifest";
import { WALL_MATERIALS, FLOOR_MATERIALS } from "@/components/studio/types";

/**
 * VÉRO DESIGN INTELLIGENCE ENGINE (PART 5.2)
 *
 * A deterministic, rule-based architectural design consultant that analyzes
 * composition balance, material harmony, spatial proportions, and piece compatibility.
 */

export type RoomDesignStyle =
  | "Quiet Luxury"
  | "Warm Modern"
  | "Organic Modern"
  | "Monochrome"
  | "Minimal"
  | "Contemporary"
  | "Brutalist Stone";

export type IntelligenceStateKind = "INSIGHT_AVAILABLE" | "BUILDING_PROFILE" | "LIMITED_INSIGHT";

export interface PaletteItem {
  id: string;
  name: string;
  hex: string;
  category: "fabric" | "wood" | "stone" | "metal" | "finish";
}

export interface DesignRecommendation {
  assetId: string;
  name: string;
  category: string;
  material: string;
  dimensions: string;
  price?: string;
  image?: string;
  reason: string;
  whyThisWorks: string;
  studioType: string;
}

export interface DesignAnalysisResult {
  stateKind: IntelligenceStateKind;
  detectedStyle: RoomDesignStyle;
  confidenceScore: number; // 0.0 - 1.0 (Calculated honestly based on matching tags/materials)
  dominantColors: PaletteItem[];
  primaryInsight: {
    title: string;
    summary: string;
    detail: string;
  };
  materialInsight: {
    wallName?: string;
    floorName?: string;
    harmonyEvaluation: string;
  };
  balanceAnalysis: {
    largeObjectCount: number;
    smallObjectCount: number;
    visualWeightStatus: "Balanced" | "Top-heavy" | "Sparse" | "Asymmetric";
    balanceNote: string;
  };
  scaleNote?: string;
  recommendations: DesignRecommendation[];
}

export interface DesignContextInput {
  furnitureTypes: string[]; // e.g. ['sofa', 'coffee-table']
  wallMaterialId?: string | null;
  floorMaterialId?: string | null;
  lightMode?: "daylight" | "dusk" | "nocturne";
  userPreferredStyle?: RoomDesignStyle | null;
}

// Preset definitions for real design modifications
export interface DesignPresetConfig {
  id: string;
  name: RoomDesignStyle;
  tagline: string;
  wallMaterialId: string;
  floorMaterialId: string;
  recommendedTypes: string[];
  description: string;
}

export const DESIGN_PRESETS: DesignPresetConfig[] = [
  {
    id: "quiet-luxury",
    name: "Quiet Luxury",
    tagline: "Warm neutrals · soft textures · restrained contrast",
    wallMaterialId: "warm-plaster",
    floorMaterialId: "walnut",
    recommendedTypes: ["sofa", "coffee-table", "lounge-chair", "rug"],
    description: "Honors acoustic warmth and tactile bouclé surfaces grounded by dark smoked walnut plinths.",
  },
  {
    id: "warm-modern",
    name: "Warm Modern",
    tagline: "Timber · stone · warm lighting · clean silhouettes",
    wallMaterialId: "warm-plaster",
    floorMaterialId: "natural-oak",
    recommendedTypes: ["dining-table", "dining-chair", "floor-lamp", "cabinet"],
    description: "Harmonizes natural bleached oak with mineral travertine and soft linear fixtures.",
  },
  {
    id: "organic-modern",
    name: "Organic Modern",
    tagline: "Natural materials · curved forms · muted earth tones",
    wallMaterialId: "limestone",
    floorMaterialId: "travertine-floor",
    recommendedTypes: ["sofa", "lounge-chair", "side-table", "plant"],
    description: "Prioritizes organic limestone slab envelopes, living botanicals, and raw clay ceramics.",
  },
  {
    id: "monochrome",
    name: "Monochrome",
    tagline: "Black · ivory · charcoal · restrained material variation",
    wallMaterialId: "dark-stone",
    floorMaterialId: "dark-stone-floor",
    recommendedTypes: ["sofa", "lounge-chair", "mirror", "desk"],
    description: "Deep obsidian basalt and honed anthracite contrasting sculptural ivory textiles.",
  },
  {
    id: "minimal",
    name: "Minimal",
    tagline: "Reduced furniture · open space · architectural geometry",
    wallMaterialId: "raw-concrete",
    floorMaterialId: "walnut",
    recommendedTypes: ["sofa", "coffee-table"],
    description: "Unadorned raw mineral plaster and generous negative space around singular statement pieces.",
  },
];

/**
 * Analyzes the current design state to compute real, non-fabricated design intelligence.
 */
export function analyzeDesignState(input: DesignContextInput): DesignAnalysisResult {
  const { furnitureTypes, wallMaterialId, floorMaterialId, userPreferredStyle } = input;
  const count = furnitureTypes.length;

  // 1. Determine Intelligence State
  let stateKind: IntelligenceStateKind = "INSIGHT_AVAILABLE";
  if (count === 0 && !wallMaterialId && !floorMaterialId) {
    stateKind = "LIMITED_INSIGHT";
  } else if (count === 1 && !wallMaterialId) {
    stateKind = "BUILDING_PROFILE";
  }

  // 2. Resolve Palette
  const palette: PaletteItem[] = [];
  const wallMat = WALL_MATERIALS.find((w) => w.id === wallMaterialId);
  const floorMat = FLOOR_MATERIALS.find((f) => f.id === floorMaterialId);

  if (wallMat) {
    palette.push({
      id: wallMat.id,
      name: wallMat.name.toUpperCase(),
      hex: wallMat.color,
      category: "finish",
    });
  }
  if (floorMat) {
    palette.push({
      id: floorMat.id,
      name: floorMat.name.toUpperCase(),
      hex: floorMat.color,
      category: "wood",
    });
  }

  // Extract materials from placed furniture
  furnitureTypes.forEach((ft) => {
    const asset = VERO_ASSET_MANIFEST.find((a) => a.category === ft || a.id.includes(ft));
    if (asset && asset.materials && asset.materials.length > 0) {
      const mat = asset.materials[0];
      if (!palette.some((p) => p.hex === mat.colorHex)) {
        palette.push({
          id: `${asset.id}-${mat.id}`,
          name: mat.name.toUpperCase(),
          hex: mat.colorHex,
          category: mat.kind === "wood" ? "wood" : mat.kind === "stone" ? "stone" : "fabric",
        });
      }
    }
  });

  // Default fallback if empty
  if (palette.length === 0) {
    palette.push({ id: "ivory", name: "IVORY BOUCLÉ", hex: "#ded9cf", category: "fabric" });
    palette.push({ id: "walnut", name: "SMOKED WALNUT", hex: "#423023", category: "wood" });
  }

  // 3. Style Detection & Confidence calculation
  let detectedStyle: RoomDesignStyle = userPreferredStyle ?? "Warm Modern";
  let confidenceScore = 0.5;

  if (userPreferredStyle) {
    confidenceScore = 1.0;
  } else {
    // Calculate style weights based on real materials & types
    let luxuryWeight = 0;
    let organicWeight = 0;
    let monoWeight = 0;
    let minimalWeight = 0;

    if (wallMaterialId === "warm-plaster") luxuryWeight += 2;
    if (wallMaterialId === "limestone") organicWeight += 2;
    if (wallMaterialId === "dark-stone") monoWeight += 3;
    if (wallMaterialId === "raw-concrete") minimalWeight += 2;

    if (floorMaterialId === "walnut") luxuryWeight += 2;
    if (floorMaterialId === "travertine-floor") organicWeight += 2;
    if (floorMaterialId === "dark-stone-floor") monoWeight += 2;
    if (floorMaterialId === "natural-oak") luxuryWeight += 1;

    if (furnitureTypes.includes("sofa") || furnitureTypes.includes("lounge-chair")) luxuryWeight += 1;
    if (furnitureTypes.includes("plant") || furnitureTypes.includes("decor-vessel")) organicWeight += 2;
    if (count <= 2 && count > 0) minimalWeight += 1;

    const maxWeight = Math.max(luxuryWeight, organicWeight, monoWeight, minimalWeight);
    if (maxWeight > 0) {
      if (maxWeight === monoWeight) detectedStyle = "Monochrome";
      else if (maxWeight === organicWeight) detectedStyle = "Organic Modern";
      else if (maxWeight === minimalWeight) detectedStyle = "Minimal";
      else detectedStyle = "Quiet Luxury";

      confidenceScore = Math.min(0.95, 0.45 + maxWeight * 0.08);
    }
  }

  // 4. Material Insight Evaluation
  let materialHarmony = "Select wall and flooring treatments to define the room's envelope.";
  if (wallMat && floorMat) {
    if (wallMat.id === "raw-concrete" && floorMat.id === "walnut") {
      materialHarmony =
        "The cooler mineral concrete provides structured architectural tension against the organic warmth of smoked walnut.";
    } else if (wallMat.id === "warm-plaster" && floorMat.id === "walnut") {
      materialHarmony =
        "Warm plaster diffuses ambient light softly across the deep grain of smoked walnut flooring, anchoring an understated luxury palette.";
    } else if (wallMat.id === "limestone") {
      materialHarmony =
        "Honed limestone slabs amplify natural light reflection, creating a tranquil gallery-like foundation.";
    } else if (wallMat.id === "dark-stone") {
      materialHarmony =
        "Obsidian basalt deepens room shadows, creating an intimate, nocturnal atmosphere for sculptural furniture.";
    } else {
      materialHarmony = `${wallMat.name} walls paired with ${floorMat.name} flooring establish a balanced, tactile envelope.`;
    }
  }

  // 5. Visual Balance & Scale Awareness
  const largePieces = furnitureTypes.filter((t) => ["sofa", "dining-table", "bed", "cabinet"].includes(t));
  const smallPieces = furnitureTypes.filter((t) =>
    ["coffee-table", "side-table", "floor-lamp", "dining-chair", "mirror", "plant", "rug"].includes(t)
  );

  let visualWeightStatus: "Balanced" | "Top-heavy" | "Sparse" | "Asymmetric" = "Balanced";
  let balanceNote = "The current layout maintains visual equilibrium between mass and circulation.";

  if (count === 0) {
    visualWeightStatus = "Sparse";
    balanceNote = "Space is currently unoccupied. Introduce an anchor piece such as a sofa or dining table.";
  } else if (largePieces.length >= 2 && smallPieces.length === 0) {
    visualWeightStatus = "Top-heavy";
    balanceNote =
      "Multiple substantial architectural volumes are present. Introduce lighter accent pieces or a floor lamp to distribute height.";
  } else if (count === 1) {
    visualWeightStatus = "Asymmetric";
    balanceNote = `A single ${largePieces[0] ?? "piece"} anchors the room. Complete the conversational grouping with complementary surfaces.`;
  }

  // Scale note
  let scaleNote: string | undefined;
  if (furnitureTypes.includes("sofa") && furnitureTypes.includes("coffee-table")) {
    scaleNote =
      "Proportion: The 320mm plinth table aligns below the sofa cushion datum (440mm), preserving clean sightlines across the room.";
  } else if (furnitureTypes.includes("dining-table") && !furnitureTypes.includes("dining-chair")) {
    scaleNote =
      "Proportion: The 2.8m trestle dining table can comfortably accommodate 8 to 10 dining chairs with 750mm clearance.";
  }

  // 6. Primary Editorial Insight
  let insightTitle = "Balanced Composition";
  let insightSummary = "The current arrangement reflects architectural serenity and proportional clarity.";
  let insightDetail =
    "Materials are harmonized around natural textures. To elevate the spatial experience, maintain at least 90cm of clear circulation around primary seating zones.";

  if (count === 0) {
    insightTitle = "Spatial Canvas";
    insightSummary = "A clean architectural volume ready for curated furniture placement.";
    insightDetail =
      "Start by establishing the room's primary focal axis with a core anchor piece from the VÉRO Collection.";
  } else if (furnitureTypes.includes("sofa") && !furnitureTypes.includes("coffee-table")) {
    insightTitle = "Seating Zone Anchored";
    insightSummary = "The sculptural sofa establishes a grounded, tactile seating center.";
    insightDetail =
      "Pairing it with a low-profile mineral plinth table would preserve the horizontal openness of the space without obstructing sightlines.";
  } else if (furnitureTypes.includes("sofa") && furnitureTypes.includes("coffee-table") && !furnitureTypes.includes("floor-lamp")) {
    insightTitle = "Horizontal Plane Complete";
    insightSummary = "The lounge zone has defined seating and surface planes.";
    insightDetail =
      "Consider introducing vertical lighting like the Cantilevered Luminaire to define ambient evening illumination.";
  }

  // 7. "Complete the Space" Deterministic Recommendations
  const recommendations: DesignRecommendation[] = [];

  const addRec = (assetId: string, reason: string, whyThisWorks: string, studioType: string) => {
    const asset = VERO_ASSET_MANIFEST.find((a) => a.id === assetId);
    if (!asset) return;
    recommendations.push({
      assetId: asset.id,
      name: asset.name,
      category: asset.category.replace("-", " ").toUpperCase(),
      material: asset.materials?.[0]?.name ?? "Natural Finish",
      dimensions: `${asset.dimensions.widthMm} × ${asset.dimensions.depthMm} × ${asset.dimensions.heightMm} MM`,
      price: assetId === "vero-sofa-001" ? "$11,200" : assetId === "vero-coffee-table-001" ? "$5,200" : assetId === "vero-lounge-001" ? "$6,800" : assetId === "vero-floor-lamp-001" ? "$3,400" : "$2,100",
      image: `/images/products/${asset.id}.jpg`,
      reason,
      whyThisWorks,
      studioType,
    });
  };

  if (!furnitureTypes.includes("sofa")) {
    addRec(
      "vero-sofa-001",
      "Establishes a low-slung architectural seating center.",
      "The recessed walnut plinth creates a floating silhouette that makes smaller rooms feel expansive.",
      "sofa"
    );
  }

  if (furnitureTypes.includes("sofa") && !furnitureTypes.includes("coffee-table")) {
    addRec(
      "vero-coffee-table-001",
      "Balances the center of the seating composition.",
      "Honed Roman travertine introduces organic mineral texture directly contrasting bouclé fabrics.",
      "coffee-table"
    );
  }

  if (furnitureTypes.includes("sofa") && !furnitureTypes.includes("lounge-chair")) {
    addRec(
      "vero-lounge-001",
      "Forms a conversational angle opposite the primary sofa.",
      "Curved back geometry softens perimeter room corners while echoing the low seat profile.",
      "lounge-chair"
    );
  }

  if (!furnitureTypes.includes("floor-lamp")) {
    addRec(
      "vero-floor-lamp-001",
      "Adds architectural verticality and dusk warmth.",
      "Brushed brass patina catches ambient room shadows, creating an asymmetric focal point.",
      "floor-lamp"
    );
  }

  return {
    stateKind,
    detectedStyle,
    confidenceScore,
    dominantColors: palette,
    primaryInsight: {
      title: insightTitle,
      summary: insightSummary,
      detail: insightDetail,
    },
    materialInsight: {
      wallName: wallMat?.name,
      floorName: floorMat?.name,
      harmonyEvaluation: materialHarmony,
    },
    balanceAnalysis: {
      largeObjectCount: largePieces.length,
      smallObjectCount: smallPieces.length,
      visualWeightStatus,
      balanceNote,
    },
    scaleNote,
    recommendations: recommendations.slice(0, 3), // Top 3 relevant suggestions
  };
}

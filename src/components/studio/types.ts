export type MaterialCategory = "wall" | "floor" | "accent";

export interface MaterialOption {
  id: string;
  name: string;
  category: MaterialCategory;
  color: string;
  roughness: number;
  metalness: number;
  texturePattern?: "concrete" | "wood" | "travertine" | "plaster" | "metal";
  previewColor: string;
}

export type LightMode = "daylight" | "dusk" | "nocturne";

export interface DirectionalSunSettings {
  azimuth: number; // 0 to 360 degrees
  elevation: number; // 10 to 80 degrees
  intensity: number; // 0.2 to 2.0
  warmth: number; // 0 (cool) to 1 (warm)
}

export type FurnitureCategory = "seating" | "tables" | "lighting" | "decor";

export interface FurnitureDefinition {
  type: string;
  name: string;
  category: FurnitureCategory;
  designer: string;
  dimensions: string;
  price: string;
  availableFabrics?: { id: string; name: string; color: string; roughness: number }[];
  availableFrames?: { id: string; name: string; color: string; metalness: number; roughness: number }[];
}

export interface PlacedFurniture {
  instanceId: string;
  type: string;
  name: string;
  category: FurnitureCategory;
  position: [number, number, number];
  rotationY: number; // radians
  scale: number;
  fabricId?: string;
  frameId?: string;
  designer: string;
  dimensions: string;
  price: string;
  productId?: string;
}

export interface ResidenceScene {
  id: string;
  name: string;
  subtitle: string;
  dimensions: string;
  ceiling: string;
  exposure: string;
  coordinates: string;
  isReady: boolean;
}

export interface StudioDesignState {
  designName: string;
  residenceId: string;
  wallMaterialId: string;
  floorMaterialId: string;
  ceilingMaterialId: string;
  lightMode: LightMode;
  sunSettings: DirectionalSunSettings;
  furniture: PlacedFurniture[];
  selectedInstanceId: string | null;
  cameraMode: "explore" | "design" | "focus";
}

export const RESIDENCES: ResidenceScene[] = [
  {
    id: "rotterdam",
    name: "ROTTERDAM PENTHOUSE",
    subtitle: "BRUTALIST CONCRETE & WALNUT MIST",
    dimensions: "184 M²",
    ceiling: "3.40 M",
    exposure: "NORTH-WEST / 312°",
    coordinates: "51.9244° N, 4.4777° E",
    isReady: true,
  },
  {
    id: "kyoto",
    name: "KYOTO PAVILION",
    subtitle: "FLUTED OAK, BRUSHED TRAVERTINE & ARCHES",
    dimensions: "240 M²",
    ceiling: "3.80 M",
    exposure: "EAST-SOUTH / 118°",
    coordinates: "35.0116° N, 135.7681° E",
    isReady: false,
  },
  {
    id: "sanctuary",
    name: "SANCTUARY RESIDENCE",
    subtitle: "SCULPTURAL BRONZE & RAW POURED SLAB",
    dimensions: "165 M²",
    ceiling: "3.20 M",
    exposure: "SOUTH-WEST / 225°",
    coordinates: "47.3769° N, 8.5417° E",
    isReady: false,
  },
];

export const WALL_MATERIALS: MaterialOption[] = [
  {
    id: "raw-concrete",
    name: "Raw Concrete",
    category: "wall",
    color: "#6b6c6e",
    roughness: 0.88,
    metalness: 0.05,
    previewColor: "#7A7B7E",
  },
  {
    id: "warm-plaster",
    name: "Warm Plaster",
    category: "wall",
    color: "#c2baa9",
    roughness: 0.94,
    metalness: 0.02,
    previewColor: "#C5BCAB",
  },
  {
    id: "limestone",
    name: "Limestone Slabs",
    category: "wall",
    color: "#9e978a",
    roughness: 0.82,
    metalness: 0.04,
    previewColor: "#A69E90",
  },
  {
    id: "dark-stone",
    name: "Obsidian Basalt",
    category: "wall",
    color: "#282a2e",
    roughness: 0.75,
    metalness: 0.12,
    previewColor: "#33363B",
  },
];

export const FLOOR_MATERIALS: MaterialOption[] = [
  {
    id: "walnut",
    name: "Smoked Walnut",
    category: "floor",
    color: "#3f2d22",
    roughness: 0.55,
    metalness: 0.08,
    previewColor: "#543C2E",
  },
  {
    id: "natural-oak",
    name: "Natural White Oak",
    category: "floor",
    color: "#9c876c",
    roughness: 0.62,
    metalness: 0.04,
    previewColor: "#AA9478",
  },
  {
    id: "travertine-floor",
    name: "Navona Travertine",
    category: "floor",
    color: "#b0a38f",
    roughness: 0.48,
    metalness: 0.06,
    previewColor: "#BDB09B",
  },
  {
    id: "dark-stone-floor",
    name: "Honed Anthracite",
    category: "floor",
    color: "#202124",
    roughness: 0.68,
    metalness: 0.15,
    previewColor: "#292B2F",
  },
];

export const FURNITURE_CATALOG: FurnitureDefinition[] = [
  {
    type: "sofa",
    name: "Sculptural Low Sofa",
    category: "seating",
    designer: "VÉRO Atelier / No. 01",
    dimensions: "2600 × 1040 × 680 MM",
    price: "$11,200",
    availableFabrics: [
      { id: "ivory", name: "Ivory Bouclé", color: "#ded9cf", roughness: 0.9 },
      { id: "sand", name: "Sand Wool", color: "#b3a693", roughness: 0.85 },
      { id: "charcoal", name: "Charcoal Chenille", color: "#2d2e30", roughness: 0.88 },
    ],
    availableFrames: [
      { id: "walnut", name: "Walnut Base", color: "#423023", metalness: 0.1, roughness: 0.6 },
      { id: "black-oak", name: "Black Oak", color: "#1c1d1f", metalness: 0.1, roughness: 0.7 },
      { id: "brass", name: "Brushed Brass", color: "#a88e5b", metalness: 0.7, roughness: 0.35 },
    ],
  },
  {
    type: "lounge-chair",
    name: "Monolithic Lounge Chair",
    category: "seating",
    designer: "Kortrijk Studio Edition",
    dimensions: "880 × 820 × 740 MM",
    price: "$6,800",
    availableFabrics: [
      { id: "ivory", name: "Ivory Bouclé", color: "#ded9cf", roughness: 0.9 },
      { id: "sand", name: "Sand Wool", color: "#b3a693", roughness: 0.85 },
      { id: "charcoal", name: "Charcoal Chenille", color: "#2d2e30", roughness: 0.88 },
    ],
    availableFrames: [
      { id: "walnut", name: "Walnut Legs", color: "#423023", metalness: 0.1, roughness: 0.6 },
      { id: "brass", name: "Aged Brass Legs", color: "#a88e5b", metalness: 0.7, roughness: 0.35 },
    ],
  },
  {
    type: "coffee-table",
    name: "Travertine Low Plinth Table",
    category: "tables",
    designer: "Tivoli Stone Workshop",
    dimensions: "1600 × 700 × 320 MM",
    price: "$5,200",
    availableFabrics: [],
    availableFrames: [
      { id: "travertine", name: "Roman Travertine", color: "#b5a995", metalness: 0.05, roughness: 0.52 },
      { id: "nero-marquina", name: "Nero Marquina", color: "#1e2024", metalness: 0.1, roughness: 0.38 },
      { id: "bronze", name: "Cast Bronze", color: "#66503c", metalness: 0.8, roughness: 0.4 },
    ],
  },
  {
    type: "dining-table",
    name: "Architectural Trestle Table",
    category: "tables",
    designer: "Zurich Master Joinery",
    dimensions: "2800 × 1050 × 750 MM",
    price: "$8,900",
    availableFabrics: [],
    availableFrames: [
      { id: "walnut", name: "Solid Smoked Walnut", color: "#3f2d22", metalness: 0.08, roughness: 0.58 },
      { id: "oak", name: "Bleached Oak", color: "#9c876c", metalness: 0.05, roughness: 0.65 },
      { id: "concrete", name: "Cast Mineral Slab", color: "#545558", metalness: 0.08, roughness: 0.8 },
    ],
  },
  {
    type: "floor-lamp",
    name: "Cantilevered Architectural Luminaire",
    category: "lighting",
    designer: "Viabizzuno Atelier",
    dimensions: "450 × 1850 MM",
    price: "$3,400",
    availableFabrics: [],
    availableFrames: [
      { id: "brass", name: "Brushed Brass", color: "#a88e5b", metalness: 0.85, roughness: 0.3 },
      { id: "black-metal", name: "Anodized Black Steel", color: "#1c1d1f", metalness: 0.9, roughness: 0.4 },
    ],
  },
  {
    type: "side-table",
    name: "Sculptural Cylinder Side Table",
    category: "tables",
    designer: "Atelier VÉRO",
    dimensions: "440 × 440 × 480 MM",
    price: "$2,100",
    availableFabrics: [],
    availableFrames: [
      { id: "travertine", name: "Honed Travertine", color: "#b5a995", metalness: 0.05, roughness: 0.52 },
      { id: "bronze", name: "Cast Bronze", color: "#66503c", metalness: 0.8, roughness: 0.4 },
    ],
  },
  {
    type: "dining-chair",
    name: "Architectural Solid Ash Dining Chair",
    category: "seating",
    designer: "Basel Joinery Workshop",
    dimensions: "520 × 540 × 790 MM",
    price: "$1,850",
    availableFabrics: [],
    availableFrames: [
      { id: "bleached-ash", name: "Bleached Natural Ash", color: "#d9cdb8", metalness: 0.03, roughness: 0.58 },
      { id: "black-stained", name: "Black Stained Ash", color: "#1c1d1f", metalness: 0.05, roughness: 0.65 },
    ],
  },
  {
    type: "bed",
    name: "Low Architectural Platform Bed",
    category: "seating",
    designer: "Kyoto Spatial Studio",
    dimensions: "2200 × 2300 × 650 MM",
    price: "$9,400",
    availableFabrics: [
      { id: "linen", name: "Belgian Linen", color: "#ded7cb", roughness: 0.95 },
      { id: "charcoal", name: "Charcoal Wool", color: "#2d2e30", roughness: 0.88 },
    ],
    availableFrames: [
      { id: "white-oak", name: "Natural White Oak", color: "#9c876c", metalness: 0.04, roughness: 0.62 },
      { id: "walnut", name: "Smoked Walnut", color: "#3f2d22", metalness: 0.08, roughness: 0.55 },
    ],
  },
  {
    type: "cabinet",
    name: "Linear Fluted Oak Credenza",
    category: "tables",
    designer: "Copenhagen Cabinetry Guild",
    dimensions: "2100 × 480 × 720 MM",
    price: "$7,200",
    availableFabrics: [],
    availableFrames: [
      { id: "natural-oak", name: "Natural White Oak", color: "#9c876c", metalness: 0.04, roughness: 0.62 },
      { id: "smoked-oak", name: "Smoked Oak", color: "#3f2d22", metalness: 0.06, roughness: 0.55 },
    ],
  },
  {
    type: "desk",
    name: "Architectural Executive Writing Bureau",
    category: "tables",
    designer: "Geneva Atelier",
    dimensions: "1900 × 850 × 740 MM",
    price: "$8,600",
    availableFabrics: [
      { id: "black-leather", name: "Inlaid Black Leather", color: "#18191c", roughness: 0.45 },
    ],
    availableFrames: [
      { id: "smoked-walnut", name: "Smoked Walnut", color: "#3f2d22", metalness: 0.08, roughness: 0.58 },
    ],
  },
  {
    type: "rug",
    name: "Architectural Berber Wool Rug",
    category: "decor",
    designer: "Atlas Mountain Cooperative",
    dimensions: "3000 × 2400 × 24 MM",
    price: "$4,200",
    availableFabrics: [
      { id: "natural-wool", name: "Natural High-Pile Wool", color: "#d6cfc2", roughness: 0.98 },
      { id: "graphite-wool", name: "Graphite Wool", color: "#2d2e30", roughness: 0.95 },
    ],
    availableFrames: [],
  },
  {
    type: "mirror",
    name: "Full-Length Monolithic Bronzed Mirror",
    category: "decor",
    designer: "Murano Glass Guild",
    dimensions: "900 × 80 × 2200 MM",
    price: "$3,800",
    availableFabrics: [],
    availableFrames: [
      { id: "dark-patina", name: "Dark Patinated Bronze", color: "#2b2520", metalness: 0.8, roughness: 0.45 },
      { id: "brushed-brass", name: "Brushed Brass", color: "#a88e5b", metalness: 0.85, roughness: 0.3 },
    ],
  },
  {
    type: "plant",
    name: "Architectural Ficus Alii in Terracotta",
    category: "decor",
    designer: "Botanical Spatial Edition",
    dimensions: "750 × 750 × 1950 MM",
    price: "$1,650",
    availableFabrics: [],
    availableFrames: [
      { id: "terracotta", name: "Raw Terracotta", color: "#8f5742", metalness: 0.0, roughness: 0.9 },
      { id: "charcoal-planter", name: "Charcoal Concrete", color: "#232426", metalness: 0.05, roughness: 0.85 },
    ],
  },
];

export const INITIAL_STUDIO_STATE: StudioDesignState = {
  designName: "Warm Walnut Residence",
  residenceId: "rotterdam",
  wallMaterialId: "raw-concrete",
  floorMaterialId: "walnut",
  ceilingMaterialId: "raw-concrete",
  lightMode: "dusk",
  sunSettings: {
    azimuth: 220,
    elevation: 32,
    intensity: 1.15,
    warmth: 0.75,
  },
  furniture: [
    {
      instanceId: "furn-1",
      type: "sofa",
      name: "Sculptural Low Sofa",
      category: "seating",
      position: [0, 0, -0.6],
      rotationY: 0,
      scale: 1,
      fabricId: "ivory",
      frameId: "walnut",
      designer: "VÉRO Atelier / No. 01",
      dimensions: "2600 × 1040 × 680 MM",
      price: "$11,200",
      productId: "vero-sofa-001",
    },
    {
      instanceId: "furn-2",
      type: "coffee-table",
      name: "Travertine Low Plinth Table",
      category: "tables",
      position: [0, 0, 0.85],
      rotationY: 0,
      scale: 1,
      frameId: "travertine",
      designer: "Tivoli Stone Workshop",
      dimensions: "1600 × 700 × 320 MM",
      price: "$5,200",
      productId: "vero-coffee-table-001",
    },
    {
      instanceId: "furn-3",
      type: "lounge-chair",
      name: "Monolithic Lounge Chair",
      category: "seating",
      position: [-1.9, 0, 0.5],
      rotationY: 0.65,
      scale: 1,
      fabricId: "sand",
      frameId: "walnut",
      designer: "Kortrijk Studio Edition",
      dimensions: "880 × 820 × 740 MM",
      price: "$6,800",
      productId: "vero-lounge-001",
    },
    {
      instanceId: "furn-4",
      type: "floor-lamp",
      name: "Cantilevered Architectural Luminaire",
      category: "lighting",
      position: [2.2, 0, -1.2],
      rotationY: -0.4,
      scale: 1,
      frameId: "brass",
      designer: "Viabizzuno Atelier",
      dimensions: "450 × 1850 MM",
      price: "$3,400",
      productId: "vero-floor-lamp-001",
    },
  ],
  selectedInstanceId: "furn-1",
  cameraMode: "explore",
};

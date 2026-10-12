export interface SpatialScene {
  id: string;
  number: string;
  name: string;
  location: string;
  dimensions: string;
  ceiling: string;
  exposure: string;
  headline: string;
  subheadline: string;
  image: string;
  description: string;
}

export interface MaterialItem {
  id: string;
  name: string;
  origin: string;
  category: "Stone" | "Wood" | "Textile" | "Metal";
  finish: string;
  colorHex: string;
  lrv: string; // Light Reflectance Value
  tactileDescription: string;
  applications: string[];
}

export interface FurnitureObject {
  id: string;
  name: string;
  designer: string;
  retailer: string;
  retailerUrl?: string;
  category: "Seating" | "Tables" | "Lighting" | "Decor";
  dimensions: string;
  material: string;
  price: string;
  image: string;
  inRoomCoordinates?: { x: number; y: number; z: number };
}

export interface JournalArticle {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  date: string;
  readTime: string;
  excerpt: string;
}

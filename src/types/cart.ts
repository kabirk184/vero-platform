/**
 * VÉRO Cart & Commerce Types
 * Part 3: AR Product → Product Details → Cart
 */

export interface CartItem {
  productId: string;
  arAssetId: string;
  name: string;
  price: number;
  currency: string;
  quantity: number;
  thumbnail: string;
  glbUrl: string;
  usdzUrl: string;
  category: string;
  collection: string;
  material?: string;
}

export type DeliveryMethodId = "white-glove" | "standard-freight" | "express-atelier";

export interface DeliveryMethodOption {
  id: DeliveryMethodId;
  name: string;
  tagline: string;
  description: string;
  fee: number; // 0 for complimentary atelier delivery
  currency: string;
}

export const DELIVERY_OPTIONS: DeliveryMethodOption[] = [
  {
    id: "white-glove",
    name: "Atelier White-Glove",
    tagline: "Placement & Assembly Included",
    description: "Architectural delivery team uncrates, positions in your room according to spatial plans, and removes all packaging.",
    fee: 0,
    currency: "PKR",
  },
  {
    id: "express-atelier",
    name: "Express Atelier Courier",
    tagline: "Priority Fabrication Dispatch",
    description: "Accelerated studio verification and prioritized metropolitan transit slot.",
    fee: 2500,
    currency: "PKR",
  },
  {
    id: "standard-freight",
    name: "Standard Residential Freight",
    tagline: "Curbside Secure Transport",
    description: "Protected climate-controlled freight delivered to building entrance or threshold.",
    fee: 0,
    currency: "PKR",
  },
];

export interface CustomerInformation {
  fullName: string;
  email: string;
  phone: string;
  notes?: string;
}

export interface DeliveryAddress {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  postalCode?: string;
  country: string;
}

export type OrderRequestStatus =
  | "request_received"
  | "atelier_review"
  | "spatial_verification"
  | "commission_scheduled";

export interface ConfirmedOrder {
  orderReference: string;
  createdAt: string; // ISO string
  items: CartItem[];
  subtotal: number;
  deliveryMethod: DeliveryMethodOption;
  deliveryFee: number;
  total: number;
  currency: string;
  customer: CustomerInformation;
  deliveryAddress: DeliveryAddress;
  status: OrderRequestStatus;
  statusLabel: string;
  isDemo: boolean;
}

export interface FutureOrderData {
  orderId?: string;
  items: CartItem[];
  subtotal: number;
  total: number;
  currency: string;
  customer?: Partial<CustomerInformation>;
  deliveryAddress?: Partial<DeliveryAddress>;
  deliveryMethod?: DeliveryMethodId;
  createdAt?: string;
}


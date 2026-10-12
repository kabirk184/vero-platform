"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { useOrder } from "@/context/order-context";
import { ConfirmedOrder, CartItem } from "@/types/cart";
import { DeliveryMap } from "@/components/tracking/delivery-map";
import { CourierContactPanel } from "@/components/tracking/courier-contact-panel";
import { AtelierConciergeModal } from "@/components/tracking/atelier-concierge-modal";
import {
  Truck,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Clock,
  MapPin,
  Camera,
  Layers,
  Sparkles,
  Info,
  HelpCircle,
  Phone,
  Mail,
  ChevronRight,
  RefreshCw,
  ExternalLink,
  MessageSquare,
  AlertTriangle,
  X,
  Copy,
  Check,
} from "lucide-react";

interface TrackClientPageProps {
  queryRef?: string;
}

export default function TrackClientPage({ queryRef }: TrackClientPageProps) {
  const { latestOrder, isOrderLoaded } = useOrder();
  const [supportModalOpen, setSupportModalOpen] = useState(false);
  const [simulationMilestoneStep, setSimulationMilestoneStep] = useState<number>(3); // Default to Step 3: Dispatched in demo
  const [copiedRef, setCopiedRef] = useState(false);

  // Resolve active order data:
  // If user has a confirmed order in context and the query matches (or no query provided), use it.
  // Otherwise if queryRef is provided, check if it matches, else create a validated fallback demo order.
  const resolvedOrder: ConfirmedOrder = useMemo(() => {
    if (latestOrder) {
      if (!queryRef || queryRef === latestOrder.orderReference) {
        return latestOrder;
      }
    }

    // Default or validated fallback commission record with authentic VÉRO SOFA 01 at PKR 19,000
    const fallbackRef = queryRef || "VRO-74192-KHI";
    return {
      orderReference: fallbackRef,
      createdAt: new Date().toISOString(),
      items: [
        {
          productId: "vero-product-sofa-001",
          arAssetId: "vero-ar-video-sofa-001",
          name: "VÉRO SOFA 01",
          price: 19000,
          currency: "PKR",
          quantity: 1,
          thumbnail: "/images/products/vero-sofa-001.jpg",
          glbUrl: "/model/sofa.glb",
          usdzUrl: "/model/Sofa.usdz",
          category: "sofa",
          collection: "VÉRO Atelier Essentials",
          material: "Bouclé Upholstery",
        },
      ],
      subtotal: 19000,
      deliveryMethod: {
        id: "white-glove",
        name: "Atelier White-Glove",
        tagline: "Placement & Assembly Included",
        description: "Architectural delivery team uncrates, positions in your room according to spatial plans, and removes all packaging.",
        fee: 0,
        currency: "PKR",
      },
      deliveryFee: 0,
      total: 19000,
      currency: "PKR",
      customer: {
        fullName: "Saira Tariq",
        email: "saira@atelier.com",
        phone: "+92 300 1234567",
        notes: "Service elevator available on side entrance.",
      },
      deliveryAddress: {
        addressLine1: "House 14, Street 8, Block 4, Clifton",
        city: "Karachi",
        country: "Pakistan",
      },
      status: "request_received",
      statusLabel: "Order request received",
      isDemo: true,
    };
  }, [latestOrder, queryRef]);

  const handleCopyOrderRef = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(resolvedOrder.orderReference);
      setCopiedRef(true);
      setTimeout(() => setCopiedRef(false), 2200);
    }
  };

  // Milestone stages with honest status vs simulation toggle
  const milestones = [
    {
      step: 1,
      title: "Order request received",
      statusText: "Confirmed in Atelier Ledger",
      time: "Official Record",
      isSourceOfTruth: true,
      description: "Commission specifications and contact details verified by VÉRO atelier.",
    },
    {
      step: 2,
      title: "Preparing your commission",
      statusText: "Atelier Review & Spatial QA",
      time: "In Progress",
      isSourceOfTruth: true,
      description: "Bouclé fabric batch calibration and structural plinth inspection.",
    },
    {
      step: 3,
      title: "Dispatched",
      statusText: "Departed Clifton Studio",
      time: "Simulated Telemetry",
      isSourceOfTruth: false,
      description: "En route via specialized climate-controlled metropolitan transport.",
    },
    {
      step: 4,
      title: "Out for delivery",
      statusText: "Approaching Destination District",
      time: "Simulated Telemetry",
      isSourceOfTruth: false,
      description: "White-glove uncrating and placement personnel assigned to transport unit.",
    },
    {
      step: 5,
      title: "Delivered",
      statusText: "In-Room Spatial Placement",
      time: "Upcoming Milestone",
      isSourceOfTruth: false,
      description: "Physical room positioning complete and client inspection verified.",
    },
  ];

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-12 pt-28 sm:pt-36 pb-24 space-y-10">
        {/* Editorial Sub-Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C]">
                LIVE TRANSIT TELEMETRY
              </span>
              <span className="text-[#8C8B88]/40">/</span>
              <span className="text-[0.625rem] font-mono tracking-[0.26em] uppercase text-[#D1C5B1]">
                PART 7: CUSTOMER INTERACTIONS &amp; CONCIERGE
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#E8E3DA] font-light leading-tight">
              TRACK YOUR COMMISSION
            </h1>
            <p className="text-xs sm:text-sm text-[#8C8B88] font-sans leading-relaxed">
              Real-time spatial visualization and simulated metropolitan transit tracking for your commissioned architectural piece.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleCopyOrderRef}
              className="text-[0.6875rem] font-mono tracking-[0.22em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors flex items-center gap-2 border border-white/10 px-3.5 py-2 hover:border-white/20 cursor-pointer"
            >
              {copiedRef ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>COPIED REF</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-[#96674C]" />
                  <span>COPY REF</span>
                </>
              )}
            </button>

            <Link
              href="/order-confirmed"
              className="text-[0.6875rem] font-mono tracking-[0.22em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors flex items-center gap-2 border border-white/10 px-3.5 py-2 hover:border-white/20"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>ORDER CONFIRMATION</span>
            </Link>

            <button
              onClick={() => setSupportModalOpen(true)}
              className="text-[0.6875rem] font-mono tracking-[0.22em] uppercase text-[#D1C5B1] hover:text-white transition-colors flex items-center gap-2 border border-[#96674C]/40 px-3.5 py-2 hover:bg-[#96674C]/10 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#96674C]" />
              <span>ATELIER CONCIERGE</span>
            </button>
          </div>
        </div>

        {/* Top Reference & Valuation Ledger Card */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Order Ref & Valuation Card (7 cols) */}
          <div className="md:col-span-7 bg-[#0B0C10] border border-white/10 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[0.5625rem] font-mono tracking-[0.28em] uppercase text-[#8C8B88] block">
                OFFICIAL COMMISSION REFERENCE
              </span>
              <div className="text-xl sm:text-2xl font-mono text-[#E8E3DA] font-semibold tracking-wider">
                {resolvedOrder.orderReference}
              </div>
              <div className="text-xs font-serif text-[#D1C5B1] pt-0.5">
                Piece: <span className="text-[#E8E3DA] font-medium">{resolvedOrder.items[0]?.name || "VÉRO SOFA 01"}</span>
              </div>
            </div>

            <div className="sm:text-right font-mono space-y-1 border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0">
              <span className="text-[0.5625rem] text-[#8C8B88] uppercase tracking-wider block">
                TOTAL VALUATION
              </span>
              <div className="text-xl font-serif text-[#E8E3DA]">
                {resolvedOrder.currency} {resolvedOrder.total.toLocaleString()}
              </div>
              <span className="text-[0.625rem] text-emerald-400 block uppercase">
                {resolvedOrder.deliveryFee === 0 ? "Complimentary White-Glove" : `Includes PKR ${resolvedOrder.deliveryFee.toLocaleString()} Delivery`}
              </span>
            </div>
          </div>

          {/* Honest Status & Simulated Disclosure Card (5 cols) */}
          <div className="md:col-span-5 bg-[#0B0C10] border border-white/10 p-5 sm:p-6 space-y-2 flex flex-col justify-between">
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[0.5625rem] font-mono tracking-[0.28em] uppercase text-[#96674C]">
                  RECORDED STATUS
                </span>
                <span className="px-2 py-0.5 text-[0.5625rem] font-mono uppercase tracking-widest border border-amber-500/30 text-amber-300 bg-amber-950/20">
                  {resolvedOrder.statusLabel}
                </span>
              </div>
              <p className="text-xs text-[#8C8B88] font-sans leading-relaxed">
                Source of Truth: Order request recorded in VÉRO Atelier. Real courier assignment begins after physical fabrication completion.
              </p>
            </div>

            <div className="pt-2 border-t border-white/5 flex items-center gap-2 text-[0.625rem] font-mono text-[#D1C5B1]">
              <Sparkles className="w-3.5 h-3.5 text-[#96674C] shrink-0" />
              <span>Simulated delivery window: 7–10 Business Days</span>
            </div>
          </div>
        </div>

        {/* Part 7: Courier Contact Panel */}
        <CourierContactPanel
          deliveryMethodName={resolvedOrder.deliveryMethod.name}
          orderReference={resolvedOrder.orderReference}
          isAssigned={false}
        />

        {/* Section 3 & 4: Interactive Map with Telemetry Courier Animation */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
                METROPOLITAN TRANSIT
              </span>
              <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                Interactive Route Telemetry
              </h2>
            </div>
            <span className="text-[0.625rem] font-mono text-[#8C8B88] hidden sm:block">
              Drag to pan · Scroll to zoom
            </span>
          </div>

          <DeliveryMap
            orderReference={resolvedOrder.orderReference}
            deliveryMethodName={resolvedOrder.deliveryMethod.name}
            destinationAddress={resolvedOrder.deliveryAddress.addressLine1}
            destinationCity={resolvedOrder.deliveryAddress.city}
          />
        </div>

        {/* Section 5: Order Milestones Timeline */}
        <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
          <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
                FABRICATION &amp; LOGISTICS
              </span>
              <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                Order Milestones
              </h2>
            </div>

            {/* Simulation milestone scrubber */}
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="text-[0.625rem] text-[#8C8B88] uppercase tracking-wider">
                Simulate Step:
              </span>
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  onClick={() => setSimulationMilestoneStep(s)}
                  className={`px-2.5 py-1 text-[0.625rem] font-mono transition-colors border cursor-pointer ${
                    simulationMilestoneStep === s
                      ? "bg-[#E8E3DA] text-[#07080E] border-white font-semibold"
                      : "bg-[#07080E] text-[#8C8B88] border-white/10 hover:border-white/20"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Timeline visualization */}
          <div className="space-y-6 relative before:absolute before:top-4 before:bottom-4 before:left-[19px] before:w-[1px] before:bg-white/10">
            {milestones.map((m) => {
              const isPassed = m.step < simulationMilestoneStep;
              const isCurrent = m.step === simulationMilestoneStep;

              return (
                <div key={m.step} className="relative flex items-start gap-5 group">
                  {/* Step node */}
                  <div
                    className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 z-10 transition-all ${
                      isPassed
                        ? "border-emerald-500/50 bg-emerald-950/40 text-emerald-400"
                        : isCurrent
                        ? "border-[#D1C5B1] bg-[#111216] text-[#E8E3DA] ring-4 ring-[#96674C]/25"
                        : "border-white/10 bg-[#07080E] text-[#8C8B88]"
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <span className="text-xs font-mono font-medium">0{m.step}</span>
                    )}
                  </div>

                  {/* Step detail card */}
                  <div className="space-y-1 pt-1 flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div className="flex items-center gap-2.5">
                        <h3 className="text-base font-serif text-[#E8E3DA]">
                          {m.title}
                        </h3>
                        {m.isSourceOfTruth ? (
                          <span className="text-[0.5625rem] font-mono uppercase px-2 py-0.5 bg-white/5 border border-white/10 text-[#D1C5B1]">
                            Verified Record
                          </span>
                        ) : (
                          <span className="text-[0.5625rem] font-mono uppercase px-2 py-0.5 bg-amber-950/20 border border-amber-500/20 text-amber-300">
                            Demo Simulation
                          </span>
                        )}
                      </div>

                      <span className="text-[0.625rem] font-mono text-[#96674C] uppercase tracking-wider">
                        {m.time}
                      </span>
                    </div>

                    <p className="text-xs text-[#8C8B88] font-sans max-w-2xl leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Section 6 & Part 7: Delivery Preferences & Piece Architecture Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Piece Architecture Card (6 cols) */}
          <div className="lg:col-span-6 bg-[#0B0C10] border border-white/10 p-6 space-y-4">
            <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
              COMMISSIONED AR OBJECT{resolvedOrder.items.length > 1 ? "S" : ""}
            </span>

            <div className="space-y-4 divide-y divide-white/5">
              {resolvedOrder.items.map((item, idx) => (
                <div key={item.productId || idx} className="flex items-center gap-4 pt-3 first:pt-0">
                  <div className="w-20 h-20 bg-[#111216] border border-white/10 shrink-0 overflow-hidden">
                    <img
                      src={item.thumbnail || "/images/placeholder-furniture.svg"}
                      alt={item.name || "VÉRO Furniture"}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "/images/placeholder-furniture.svg";
                      }}
                    />
                  </div>

                  <div className="space-y-1 min-w-0 flex-1">
                    <span className="text-[0.5625rem] font-mono tracking-widest text-[#96674C] uppercase block">
                      {item.collection || "VÉRO Atelier Essentials"}
                    </span>
                    <h3 className="text-lg font-serif text-[#E8E3DA] font-light truncate">
                      {item.name}
                    </h3>
                    <div className="text-xs font-mono text-[#D1C5B1]">
                      Unit Price: {item.currency} {item.price.toLocaleString()} × {item.quantity}
                    </div>

                    <Link
                      href={`/ar-video?product=${item.productId}`}
                      className="inline-flex items-center gap-1.5 text-[0.5625rem] font-mono tracking-widest uppercase text-[#D1C5B1] hover:text-white pt-1"
                    >
                      <Camera className="w-3 h-3 text-[#96674C]" />
                      <span>VIEW IN LIVE AR</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Delivery Preferences & Destination Card (6 cols) */}
          <div className="lg:col-span-6 bg-[#0B0C10] border border-white/10 p-6 space-y-4">
            <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
              DELIVERY PREFERENCES &amp; DESTINATION
            </span>

            <div className="space-y-3 text-xs font-mono">
              <div className="flex items-start justify-between gap-3 p-3 bg-[#07080E] border border-white/5">
                <div>
                  <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">SELECTED METHOD</span>
                  <span className="text-[#E8E3DA] font-medium">{resolvedOrder.deliveryMethod.name}</span>
                  <div className="text-[0.625rem] text-[#8C8B88]">{resolvedOrder.deliveryMethod.tagline}</div>
                </div>
                <div className="text-right">
                  <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">DELIVERY FEE</span>
                  <span className="text-[#D1C5B1]">
                    {resolvedOrder.deliveryFee === 0 ? "Complimentary" : `${resolvedOrder.currency} ${resolvedOrder.deliveryFee.toLocaleString()}`}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 p-3 bg-[#07080E] border border-white/5">
                <MapPin className="w-4 h-4 text-[#96674C] shrink-0 mt-0.5" />
                <div className="space-y-0.5 text-[#E8E3DA]">
                  <div>{resolvedOrder.deliveryAddress.addressLine1}</div>
                  <div className="text-[#8C8B88]">
                    {resolvedOrder.deliveryAddress.city}, {resolvedOrder.deliveryAddress.country}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Section 7: Customer Return Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-white/10 text-xs font-mono">
          <Link
            href="/order-confirmed"
            className="text-[#D1C5B1] hover:text-white uppercase tracking-widest text-[0.6875rem] flex items-center gap-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>RETURN TO ORDER CONFIRMATION</span>
          </Link>

          <div className="flex items-center gap-6">
            <button
              onClick={() => setSupportModalOpen(true)}
              className="text-[#D1C5B1] hover:text-white uppercase tracking-widest text-[0.6875rem] flex items-center gap-1.5 cursor-pointer"
            >
              <MessageSquare className="w-3 h-3 text-[#96674C]" />
              <span>CONTACT CONCIERGE</span>
            </button>

            <Link
              href="/ar-video"
              className="text-[#8C8B88] hover:text-[#E8E3DA] uppercase tracking-widest text-[0.6875rem]"
            >
              RE-ENTER AR VIDEO
            </Link>

            <Link
              href="/"
              className="text-[#8C8B88] hover:text-[#E8E3DA] uppercase tracking-widest text-[0.6875rem]"
            >
              RETURN TO VÉRO HOME
            </Link>
          </div>
        </div>
      </main>

      {/* Atelier Concierge Modal */}
      <AtelierConciergeModal
        isOpen={supportModalOpen}
        onClose={() => setSupportModalOpen(false)}
        orderReference={resolvedOrder.orderReference}
        supportEmail="concierge@vero-spatial.com"
        pieceName={resolvedOrder.items[0]?.name || "VÉRO SOFA 01"}
      />

      <Footer />
    </div>
  );
}


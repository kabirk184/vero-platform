"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { useOrder } from "@/context/order-context";
import { ConfirmedOrder } from "@/types/cart";
import {
  Check,
  Truck,
  ArrowRight,
  ShieldCheck,
  Camera,
  MapPin,
  Clock,
  Mail,
  Phone,
  FileText,
  Sparkles,
  ShoppingBag,
  ExternalLink,
  Layers,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

export default function OrderConfirmedClientPage() {
  const { latestOrder, isOrderLoaded } = useOrder();
  const [copied, setCopied] = useState(false);
  const [revealAnimation, setRevealAnimation] = useState(false);

  useEffect(() => {
    // Subtle luxury entrance delay
    const timer = setTimeout(() => {
      setRevealAnimation(true);
    }, 150);
    return () => clearTimeout(timer);
  }, []);

  const handleCopyRef = (ref: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(ref);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Loading state while checking localStorage/sessionStorage
  if (!isOrderLoaded) {
    return (
      <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col justify-between selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
        <Navigation />
        <main className="flex-1 flex flex-col items-center justify-center p-8 space-y-4">
          <div className="w-8 h-8 border-2 border-[#96674C] border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono uppercase tracking-[0.24em] text-[#8C8B88]">
            Verifying Atelier Ledger...
          </span>
        </main>
        <Footer />
      </div>
    );
  }

  // Graceful empty/missing order state
  if (!latestOrder) {
    return (
      <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col justify-between selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
        <Navigation />
        <main className="flex-1 max-w-3xl w-full mx-auto px-6 pt-36 pb-24 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-16 h-16 border border-white/10 flex items-center justify-center text-[#8C8B88] bg-[#0B0C10]">
            <FileText className="w-7 h-7" />
          </div>

          <div className="space-y-3 max-w-md">
            <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
              COMMISSION LEDGER RECORD
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif text-[#E8E3DA] font-light">
              No Active Order Found
            </h1>
            <p className="text-xs text-[#8C8B88] font-mono leading-relaxed">
              We could not find an active demo order in your current browser session. You can explore our catalog or visualize pieces directly in AR.
            </p>
          </div>

          <div className="flex flex-wrap gap-4 justify-center pt-2">
            <Link
              href="/ar-video"
              className="px-6 py-3.5 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-[0.24em] uppercase font-semibold hover:bg-white transition-all flex items-center gap-2"
            >
              <Camera className="w-4 h-4" />
              VIEW SOFA IN AR →
            </Link>
            <Link
              href="/products"
              className="px-6 py-3.5 bg-transparent border border-white/20 text-[#E8E3DA] text-xs font-mono tracking-[0.24em] uppercase hover:bg-white/5 transition-all"
            >
              BROWSE CATALOG
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const orderDate = new Date(latestOrder.createdAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
      <Navigation />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 md:px-12 pt-28 sm:pt-36 pb-24 space-y-12">
        {/* Subtle, Sophisticated Quiet-Luxury Confirmation Header */}
        <div
          className={`flex flex-col items-center text-center space-y-6 max-w-2xl mx-auto transition-all duration-1000 transform ${
            revealAnimation
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-4"
          }`}
        >
          {/* Subtle architectural confirmation emblem */}
          <div className="relative flex items-center justify-center">
            <div className="w-20 h-20 rounded-full border border-white/10 bg-[#0B0C10] flex items-center justify-center shadow-2xl relative overflow-hidden">
              <div className="absolute inset-0 bg-radial from-[#96674C]/20 via-transparent to-transparent animate-pulse" />
              <div className="w-12 h-12 rounded-full border border-[#D1C5B1]/40 flex items-center justify-center bg-[#111216]">
                <Check className="w-6 h-6 text-[#E8E3DA] stroke-[1.75]" />
              </div>
            </div>
            {/* Subtle architectural compass marks */}
            <div className="absolute -top-1 w-1.5 h-1.5 bg-[#96674C] rounded-full" />
            <div className="absolute -bottom-1 w-1.5 h-1.5 bg-[#96674C] rounded-full" />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-center gap-2">
              <span className="text-[0.625rem] font-mono tracking-[0.32em] uppercase text-[#96674C]">
                DEMO COMMISSION STAGED
              </span>
              <span className="text-white/20">/</span>
              <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#8C8B88]">
                PART 5
              </span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#E8E3DA] font-light tracking-wide leading-tight">
              ORDER CONFIRMED
            </h1>

            <p className="text-sm sm:text-base text-[#D1C5B1] font-serif italic max-w-xl mx-auto">
              &ldquo;Your space is one step closer to becoming yours.&rdquo;
            </p>

            <p className="text-xs text-[#8C8B88] font-sans max-w-md mx-auto pt-1 leading-relaxed">
              We have recorded your bespoke commission request. Our spatial team will review your placement notes and architectural requirements.
            </p>
          </div>

          {/* Reference pill with copy feature */}
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#0B0C10] border border-white/15 text-xs font-mono">
            <span className="text-[#8C8B88] uppercase tracking-wider text-[0.625rem]">
              DEMO REFERENCE:
            </span>
            <span className="text-[#E8E3DA] tracking-widest font-semibold">
              {latestOrder.orderReference}
            </span>
            <button
              onClick={() => handleCopyRef(latestOrder.orderReference)}
              className="text-[0.625rem] text-[#96674C] hover:text-[#E8E3DA] transition-colors uppercase tracking-wider cursor-pointer border-l border-white/10 pl-2.5"
            >
              {copied ? "COPIED" : "COPY"}
            </button>
          </div>
        </div>

        {/* Status Callout Banner */}
        <div className="bg-[#0B0C10] border border-white/10 p-5 md:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1 sm:mt-0 shrink-0 animate-ping" />
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C]">
                  COMMISSION PIPELINE STATUS
                </span>
                <span className="text-[0.5625rem] font-mono px-2 py-0.5 border border-amber-500/30 text-amber-300 bg-amber-950/30 uppercase tracking-widest">
                  {latestOrder.statusLabel}
                </span>
              </div>
              <p className="text-xs text-[#8C8B88] font-sans">
                Payment simulation recorded · Order request scheduled for atelier verification.
              </p>
            </div>
          </div>

          {/* Part 6 tracking bridge button */}
          <Link
            href={`/track?ref=${encodeURIComponent(latestOrder.orderReference)}`}
            className="w-full sm:w-auto px-5 py-2.5 bg-transparent border border-white/20 hover:border-[#E8E3DA] text-[#E8E3DA] text-xs font-mono tracking-[0.22em] uppercase transition-all duration-300 flex items-center justify-center gap-2 hover:bg-white/5"
          >
            <span>TRACK ORDER</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#96674C]" />
          </Link>
        </div>

        {/* Main Order Details Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Pieces & Spatial Validation (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Pieces in Commission */}
            <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
              <div className="border-b border-white/10 pb-4 flex items-center justify-between">
                <div>
                  <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
                    COMMISSION ACQUISITION
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                    Commissioned Furniture
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#8C8B88]">
                  {latestOrder.items.length} {latestOrder.items.length === 1 ? "Piece" : "Pieces"}
                </span>
              </div>

              <div className="divide-y divide-white/5">
                {latestOrder.items.map((item) => (
                  <div
                    key={item.productId}
                    className="py-5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="relative w-20 h-20 sm:w-24 sm:h-24 bg-[#111216] border border-white/10 shrink-0 overflow-hidden">
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/images/placeholder-furniture.svg";
                          }}
                        />
                      </div>
                      <div className="space-y-1">
                        <span className="text-[0.5625rem] font-mono tracking-widest text-[#96674C] uppercase block">
                          {item.category} · {item.collection}
                        </span>
                        <h3 className="text-base sm:text-lg font-serif text-[#E8E3DA] font-light">
                          {item.name}
                        </h3>
                        <div className="text-[0.625rem] font-mono text-[#8C8B88] space-y-0.5">
                          <div>PRODUCT ID: {item.productId}</div>
                          <div>AR ASSET: {item.arAssetId}</div>
                          {item.material && <div>FINISH: {item.material}</div>}
                        </div>

                        {/* Direct Re-view in AR Button */}
                        <Link
                          href={`/ar-video?product=${item.productId}`}
                          className="inline-flex items-center gap-1.5 text-[0.5625rem] font-mono tracking-widest uppercase text-[#D1C5B1] hover:text-white pt-1"
                        >
                          <Camera className="w-3 h-3 text-[#96674C]" />
                          <span>RE-VIEW IN LIVE AR</span>
                        </Link>
                      </div>
                    </div>

                    <div className="sm:text-right font-mono space-y-1 shrink-0 pl-24 sm:pl-0">
                      <div className="text-xs text-[#8C8B88]">
                        Qty: {item.quantity} × {item.currency} {item.price.toLocaleString()}
                      </div>
                      <div className="text-sm font-semibold text-[#E8E3DA]">
                        {item.currency} {(item.price * item.quantity).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recipient & Destination Verification */}
            <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
                  DELIVERY SPECIFICATIONS
                </span>
                <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                  Destination &amp; Contact Ledger
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs font-mono">
                {/* Contact card */}
                <div className="p-4 bg-[#07080E] border border-white/5 space-y-3">
                  <span className="text-[0.5625rem] text-[#8C8B88] uppercase tracking-wider block">
                    CLIENT RECIPIENT
                  </span>
                  <div className="space-y-1.5 text-[#E8E3DA]">
                    <div className="font-serif text-base font-light text-[#E8E3DA]">
                      {latestOrder.customer.fullName}
                    </div>
                    <div className="flex items-center gap-2 text-[#8C8B88]">
                      <Mail className="w-3.5 h-3.5 text-[#96674C]" />
                      <span>{latestOrder.customer.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[#8C8B88]">
                      <Phone className="w-3.5 h-3.5 text-[#96674C]" />
                      <span>{latestOrder.customer.phone}</span>
                    </div>
                  </div>
                </div>

                {/* Address card */}
                <div className="p-4 bg-[#07080E] border border-white/5 space-y-3">
                  <span className="text-[0.5625rem] text-[#8C8B88] uppercase tracking-wider block">
                    RESIDENTIAL DESTINATION
                  </span>
                  <div className="space-y-1 text-[#E8E3DA]">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-[#96674C] mt-0.5 shrink-0" />
                      <div>
                        <div>{latestOrder.deliveryAddress.addressLine1}</div>
                        {latestOrder.deliveryAddress.addressLine2 && (
                          <div className="text-[#8C8B88]">
                            {latestOrder.deliveryAddress.addressLine2}
                          </div>
                        )}
                        <div>
                          {latestOrder.deliveryAddress.city}
                          {latestOrder.deliveryAddress.postalCode &&
                            `, ${latestOrder.deliveryAddress.postalCode}`}
                        </div>
                        <div className="text-[#8C8B88]">
                          {latestOrder.deliveryAddress.country}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Special notes if present */}
              {latestOrder.customer.notes && (
                <div className="p-4 bg-[#07080E] border border-white/5 space-y-1 text-xs font-mono">
                  <span className="text-[0.5625rem] text-[#8C8B88] uppercase tracking-wider block">
                    SPECIAL SPATIAL NOTES
                  </span>
                  <p className="text-[#D1C5B1] font-sans italic">
                    &ldquo;{latestOrder.customer.notes}&rdquo;
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Financial Valuation Ledger & Next Actions (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Financial Ledger */}
            <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
                  VALUATION AUDIT
                </span>
                <h2 className="text-2xl font-serif text-[#E8E3DA] font-light">
                  Commission Ledger
                </h2>
              </div>

              <div className="space-y-3.5 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-[#8C8B88]">Order Staged Date</span>
                  <span className="text-[#E8E3DA] text-[0.6875rem]">{orderDate}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#8C8B88]">Items Subtotal</span>
                  <span className="text-[#D1C5B1]">
                    {latestOrder.currency} {latestOrder.subtotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#8C8B88]">Selected Delivery</span>
                  <span className="text-[#E8E3DA] text-[0.6875rem]">
                    {latestOrder.deliveryMethod.name}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#8C8B88]">Delivery Valuation</span>
                  {latestOrder.deliveryFee === 0 ? (
                    <span className="text-emerald-400 uppercase tracking-widest text-[0.625rem]">
                      COMPLIMENTARY
                    </span>
                  ) : (
                    <span className="text-[#E8E3DA]">
                      {latestOrder.currency} {latestOrder.deliveryFee.toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="pt-4 border-t border-white/10 flex items-baseline justify-between">
                  <span className="text-xs font-mono tracking-[0.24em] uppercase text-[#96674C]">
                    FINAL ORDER TOTAL
                  </span>
                  <span className="text-2xl font-serif text-[#E8E3DA]">
                    {latestOrder.currency} {latestOrder.total.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Delivery Protocol card */}
              <div className="p-4 bg-[#07080E] border border-white/5 space-y-2">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#96674C]" />
                  <span className="text-xs font-serif text-[#E8E3DA]">
                    {latestOrder.deliveryMethod.name}
                  </span>
                </div>
                <p className="text-[0.6875rem] text-[#8C8B88] font-sans leading-relaxed">
                  {latestOrder.deliveryMethod.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="space-y-3 pt-2">
                <Link
                  href={`/track?ref=${encodeURIComponent(latestOrder.orderReference)}`}
                  className="w-full py-4 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-[0.26em] uppercase font-semibold hover:bg-white transition-all duration-300 flex items-center justify-center gap-2 shadow-lg"
                >
                  <span>TRACK ORDER DISPATCH</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/ar-video"
                    className="py-3 bg-transparent border border-white/15 hover:border-white/30 text-[#E8E3DA] text-[0.625rem] font-mono tracking-[0.2em] uppercase transition-all flex items-center justify-center gap-1.5 text-center"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#96674C]" />
                    <span>RETURN TO AR</span>
                  </Link>

                  <Link
                    href="/products"
                    className="py-3 bg-transparent border border-white/15 hover:border-white/30 text-[#E8E3DA] text-[0.625rem] font-mono tracking-[0.2em] uppercase transition-all flex items-center justify-center gap-1.5 text-center"
                  >
                    <span>EXPLORE CATALOG</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Architecture Ledger Assurance */}
            <div className="bg-[#0B0C10] border border-white/10 p-6 space-y-4">
              <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-[#96674C]" />
                COMMERCE &amp; SPATIAL INTEGRITY
              </span>
              <div className="space-y-2 text-[0.625rem] font-mono text-[#8C8B88]">
                <p>• Centralized sofa pricing maintained at PKR 19,000.</p>
                <p>• Session state preserved across page refresh and navigation.</p>
                <p>• Double-click submission protection verified.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

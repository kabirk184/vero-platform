"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/context/cart-context";
import { useOrder } from "@/context/order-context";
import {
  DELIVERY_OPTIONS,
  DeliveryMethodOption,
  ConfirmedOrder,
} from "@/types/cart";
import {
  ShieldCheck,
  Truck,
  ArrowLeft,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Camera,
  Check,
  AlertCircle,
  Clock,
  Layers,
} from "lucide-react";

export default function CheckoutClientPage() {
  const router = useRouter();
  const { items, itemCount, subtotal, currency, clearCart } = useCart();
  const { setConfirmedOrder } = useOrder();

  // Selected delivery option (Default to Atelier White-Glove complimentary)
  const [selectedDelivery, setSelectedDelivery] = useState<DeliveryMethodOption>(
    DELIVERY_OPTIONS[0]
  );

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [addressLine1, setAddressLine1] = useState("");
  const [addressLine2, setAddressLine2] = useState("");
  const [city, setCity] = useState("Karachi");
  const [postalCode, setPostalCode] = useState("");
  const [country, setCountry] = useState("Pakistan");
  const [notes, setNotes] = useState("");

  // Validation & Submission lock
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const deliveryFee = selectedDelivery.fee;
  const grandTotal = subtotal + deliveryFee;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // Prevent double-click

    // Validation
    if (!fullName.trim()) {
      setErrorMsg("Please enter your full name for the atelier commission record.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Please provide a valid email address to receive your acquisition receipt.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Please provide a direct phone number for courier arrival coordination.");
      return;
    }
    if (!addressLine1.trim()) {
      setErrorMsg("Please provide the delivery street address.");
      return;
    }
    if (!city.trim()) {
      setErrorMsg("Please enter the destination city.");
      return;
    }

    setErrorMsg(null);
    setIsSubmitting(true);

    try {
      // Generate clean high-aesthetic demo order reference: e.g. VRO-82914-KHI
      const randomSeq = Math.floor(10000 + Math.random() * 90000);
      const cityCode = city.slice(0, 3).toUpperCase() || "VRO";
      const orderReference = `VRO-${randomSeq}-${cityCode}`;

      const confirmed: ConfirmedOrder = {
        orderReference,
        createdAt: new Date().toISOString(),
        items: [...items],
        subtotal,
        deliveryMethod: selectedDelivery,
        deliveryFee,
        total: grandTotal,
        currency: currency || "PKR",
        customer: {
          fullName: fullName.trim(),
          email: email.trim(),
          phone: phone.trim(),
          notes: notes.trim() || undefined,
        },
        deliveryAddress: {
          addressLine1: addressLine1.trim(),
          addressLine2: addressLine2.trim() || undefined,
          city: city.trim(),
          postalCode: postalCode.trim() || undefined,
          country: country.trim() || "Pakistan",
        },
        status: "request_received",
        statusLabel: "Order request received",
        isDemo: true,
      };

      // Save into Order Context & browser storage
      setConfirmedOrder(confirmed);

      // Clear cart items now that order request has been staged
      clearCart();

      // Seamless editorial transition to confirmation page
      router.push("/order-confirmed");
    } catch (err) {
      console.error("Order staging error:", err);
      setIsSubmitting(false);
      setErrorMsg("Could not stage order commission. Please retry.");
    }
  };

  // If cart is empty and user lands on checkout
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
        <Navigation />
        <main className="flex-1 max-w-4xl w-full mx-auto px-6 pt-36 pb-24 flex flex-col items-center justify-center text-center space-y-6">
          <div className="w-16 h-16 border border-white/10 flex items-center justify-center text-[#8C8B88] bg-[#0B0C10]">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <div className="space-y-2 max-w-md">
            <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
              COMMISSION LEDGER EMPTY
            </span>
            <h1 className="text-2xl sm:text-3xl font-serif text-[#E8E3DA] font-light">
              No Pieces in Acquisition Ledger
            </h1>
            <p className="text-xs text-[#8C8B88] font-mono leading-relaxed">
              Before proceeding to checkout, select an architectural piece or explore the sofa in our live camera AR viewer.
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

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-12 pt-28 sm:pt-36 pb-24 space-y-12">
        {/* Header Ledger */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C]">
                ATELIER ACQUISITIONS
              </span>
              <span className="text-[#8C8B88]/40">/</span>
              <span className="text-[0.625rem] font-mono tracking-[0.26em] uppercase text-[#D1C5B1]">
                COMMISSION CHECKOUT
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#E8E3DA] font-light leading-tight">
              Bespoke Commission
            </h1>
            <p className="text-xs sm:text-sm text-[#8C8B88] font-sans leading-relaxed">
              Complete your contact details and specify the delivery method. This stages your demo order request with the atelier team.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/cart"
              className="text-[0.6875rem] font-mono tracking-[0.22em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>RETURN TO CART</span>
            </Link>
          </div>
        </div>

        {/* Error notification banner */}
        {errorMsg && (
          <div className="p-4 bg-rose-950/40 border border-rose-500/40 text-xs font-mono text-rose-300 flex items-center gap-3">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Form: Contact & Delivery (7 cols) */}
          <div className="lg:col-span-7 space-y-8">
            {/* Section 1: Customer Contact Details */}
            <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
              <div className="border-b border-white/10 pb-4 flex items-center justify-between">
                <div>
                  <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
                    STEP 01
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                    Recipient &amp; Commission Contact
                  </h2>
                </div>
                <span className="text-[0.5625rem] font-mono text-[#8C8B88] uppercase tracking-widest">
                  Required Fields
                </span>
              </div>

              <div className="space-y-4 text-xs font-mono">
                <div>
                  <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                    Full Legal Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Saira Tariq"
                    className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="saira@atelier.com"
                      className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+92 300 1234567"
                      className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Delivery Destination */}
            <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
                  STEP 02
                </span>
                <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                  Architectural Delivery Address
                </h2>
              </div>

              <div className="space-y-4 text-xs font-mono">
                <div>
                  <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                    Street Address / Residence *
                  </label>
                  <input
                    type="text"
                    required
                    value={addressLine1}
                    onChange={(e) => setAddressLine1(e.target.value)}
                    placeholder="House 14, Street 8, Block 4, Clifton"
                    className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                    Apartment, Floor, or Suite (Optional)
                  </label>
                  <input
                    type="text"
                    value={addressLine2}
                    onChange={(e) => setAddressLine2(e.target.value)}
                    placeholder="Floor 4, Penthouse West"
                    className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                      City *
                    </label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Karachi"
                      className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                      Postal Code
                    </label>
                    <input
                      type="text"
                      value={postalCode}
                      onChange={(e) => setPostalCode(e.target.value)}
                      placeholder="75600"
                      className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                    />
                  </div>

                  <div>
                    <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                      Country
                    </label>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-[#07080E] border border-white/10 px-4 py-3 text-sm text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[0.625rem] text-[#8C8B88] uppercase tracking-wider mb-1.5">
                    Spatial Notes or Placement Instructions (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Service elevator available on side entrance; position aligned with living room terrace window."
                    className="w-full bg-[#07080E] border border-white/10 p-3 text-xs text-[#E8E3DA] placeholder:text-[#8C8B88]/40 focus:outline-none focus:border-[#D1C5B1] transition-colors resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Delivery Method Selection */}
            <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
              <div className="border-b border-white/10 pb-4 flex items-center justify-between">
                <div>
                  <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
                    STEP 03
                  </span>
                  <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
                    Delivery &amp; White-Glove Method
                  </h2>
                </div>
                <Truck className="w-5 h-5 text-[#96674C]" />
              </div>

              <div className="space-y-3">
                {DELIVERY_OPTIONS.map((opt) => {
                  const isSelected = selectedDelivery.id === opt.id;
                  return (
                    <div
                      key={opt.id}
                      onClick={() => setSelectedDelivery(opt)}
                      className={`p-4 border transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-[#111216] border-[#D1C5B1] shadow-md"
                          : "bg-[#07080E] border-white/10 hover:border-white/20"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`mt-1 w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected
                              ? "border-[#D1C5B1] bg-[#D1C5B1]"
                              : "border-white/30"
                          }`}
                        >
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#07080E]" />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-serif text-[#E8E3DA] font-medium">
                              {opt.name}
                            </span>
                            <span className="text-[0.5625rem] font-mono text-[#96674C] uppercase tracking-wider">
                              · {opt.tagline}
                            </span>
                          </div>
                          <p className="text-xs text-[#8C8B88] font-sans leading-relaxed max-w-md">
                            {opt.description}
                          </p>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0 pl-7 sm:pl-0 font-mono text-xs">
                        {opt.fee === 0 ? (
                          <span className="text-emerald-400 uppercase tracking-widest text-[0.625rem]">
                            COMPLIMENTARY
                          </span>
                        ) : (
                          <span className="text-[#E8E3DA]">
                            {opt.currency} {opt.fee.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Summary Deck (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6 sticky top-28">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
                  ORDER VALUATION
                </span>
                <h2 className="text-2xl font-serif text-[#E8E3DA] font-light">
                  Commission Summary
                </h2>
              </div>

              {/* Items List in summary */}
              <div className="space-y-3 divide-y divide-white/5 max-h-60 overflow-y-auto pr-1">
                {items.map((item) => (
                  <div key={item.productId} className="pt-3 first:pt-0 flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#111216] border border-white/10 shrink-0 overflow-hidden">
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "/images/placeholder-furniture.svg";
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-serif text-[#E8E3DA] truncate">
                        {item.name}
                      </h4>
                      <span className="text-[0.625rem] font-mono text-[#8C8B88]">
                        Qty: {item.quantity} × {item.currency} {item.price.toLocaleString()}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-[#D1C5B1] shrink-0">
                      {item.currency} {(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Calculation breakdown */}
              <div className="space-y-3 pt-3 border-t border-white/10 text-xs font-mono">
                <div className="flex items-center justify-between">
                  <span className="text-[#8C8B88]">Pieces ({itemCount}) Subtotal</span>
                  <span className="text-[#D1C5B1]">
                    {currency} {subtotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#8C8B88]">Delivery Method</span>
                  <span className="text-[#E8E3DA] text-[0.6875rem]">
                    {selectedDelivery.name}
                  </span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-[#8C8B88]">Delivery Fee</span>
                  {deliveryFee === 0 ? (
                    <span className="text-emerald-400 uppercase tracking-widest text-[0.625rem]">
                      COMPLIMENTARY
                    </span>
                  ) : (
                    <span className="text-[#E8E3DA]">
                      {currency} {deliveryFee.toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="pt-4 border-t border-white/10 flex items-baseline justify-between">
                  <span className="text-xs font-mono tracking-[0.24em] uppercase text-[#96674C]">
                    FINAL ORDER TOTAL
                  </span>
                  <span className="text-2xl font-serif text-[#E8E3DA]">
                    {currency} {grandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              {/* Notice regarding demo order processing */}
              <div className="p-3 bg-[#07080E] border border-white/5 space-y-1 text-[0.625rem] font-mono text-[#8C8B88]">
                <div className="flex items-center gap-1.5 text-[#D1C5B1]">
                  <Sparkles className="w-3.5 h-3.5 text-[#96674C]" />
                  <span>DEMO ORDER REQUEST</span>
                </div>
                <p>
                  No payment processor is connected. Submitting places a bespoke commission request for atelier review.
                </p>
              </div>

              {/* Submit Trigger with Double-Click Protection */}
              <div className="space-y-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`w-full py-4 text-xs font-mono tracking-[0.26em] uppercase font-semibold transition-all duration-300 flex items-center justify-center gap-2 shadow-lg ${
                    isSubmitting
                      ? "bg-white/20 text-[#8C8B88] cursor-wait"
                      : "bg-[#E8E3DA] text-[#07080E] hover:bg-white cursor-pointer active:scale-98"
                  }`}
                >
                  {isSubmitting ? (
                    <span>PROCESSING COMMISSION...</span>
                  ) : (
                    <>
                      <span>CONFIRM ORDER REQUEST</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-[0.5625rem] font-mono text-[#8C8B88] text-center leading-relaxed">
                  Upon submission, you will receive an official demo order reference with direct tracking links for Part 6.
                </p>
              </div>

              {/* Integrity guarantee */}
              <div className="pt-2 border-t border-white/5 flex items-center gap-2 text-[0.625rem] font-mono text-[#8C8B88]">
                <ShieldCheck className="w-3.5 h-3.5 text-[#96674C]" />
                <span>Centralized catalog valuation · Authentic AR continuity</span>
              </div>
            </div>
          </div>
        </form>
      </main>

      <Footer />
    </div>
  );
}

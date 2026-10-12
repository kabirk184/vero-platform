"use client";

import React from "react";
import Link from "next/link";
import { Navigation } from "@/components/layout/navigation";
import { Footer } from "@/components/layout/footer";
import { useCart } from "@/context/cart-context";
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  ArrowRight,
  Camera,
  ShieldCheck,
  Truck,
  ArrowLeft,
} from "lucide-react";

export default function CartClientPage() {
  const { items, itemCount, subtotal, currency, updateQuantity, removeItem, clearCart } = useCart();

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans antialiased flex flex-col selection:bg-[#96674C]/30 selection:text-[#E8E3DA]">
      <Navigation />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 md:px-12 pt-28 sm:pt-36 pb-24 space-y-12">
        {/* Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-3">
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C]">
                ATELIER ACQUISITIONS
              </span>
              <span className="text-[#8C8B88]/40">/</span>
              <span className="text-[0.625rem] font-mono tracking-[0.26em] uppercase text-[#D1C5B1]">
                CART LEDGER
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-serif text-[#E8E3DA] font-light leading-tight">
              Selected Pieces
            </h1>
            <p className="text-xs sm:text-sm text-[#8C8B88] font-sans leading-relaxed">
              Review your curated furniture commissions. Each piece is linked to our architectural AR pipeline for genuine spatial validation.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <Link
              href="/products"
              className="text-[0.6875rem] font-mono tracking-[0.22em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>CONTINUE SHOPPING</span>
            </Link>
          </div>
        </div>

        {/* Main Cart Content */}
        {items.length === 0 ? (
          <div className="py-20 flex flex-col items-center justify-center text-center space-y-6 border border-white/10 bg-[#0B0C10] p-8 md:p-16">
            <div className="w-16 h-16 border border-white/15 flex items-center justify-center text-[#8C8B88]">
              <ShoppingBag className="w-8 h-8" />
            </div>
            <div className="space-y-2 max-w-md">
              <h2 className="text-2xl font-serif font-light text-[#E8E3DA]">
                Your cart contains no active commissions
              </h2>
              <p className="text-xs text-[#8C8B88] font-mono leading-relaxed">
                Experience our curated architectural furniture in live AR before adding pieces to your acquisition ledger.
              </p>
            </div>
            <div className="flex flex-wrap gap-4 justify-center pt-4">
              <Link
                href="/ar-video"
                className="px-6 py-3.5 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-[0.24em] uppercase font-semibold hover:bg-white transition-all flex items-center gap-2"
              >
                <Camera className="w-4 h-4" />
                ENTER AR VIDEO →
              </Link>
              <Link
                href="/products"
                className="px-6 py-3.5 bg-transparent border border-white/20 text-[#E8E3DA] text-xs font-mono tracking-[0.24em] uppercase hover:bg-white/5 transition-all"
              >
                BROWSE CATALOG
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Items Table / List (7 cols on lg) */}
            <div className="lg:col-span-8 space-y-4">
              <div className="border border-white/10 bg-[#0B0C10] divide-y divide-white/5">
                {/* Table Header (Desktop) */}
                <div className="hidden sm:grid sm:grid-cols-12 gap-4 p-4 text-[0.625rem] font-mono tracking-[0.22em] text-[#8C8B88] uppercase">
                  <div className="sm:col-span-6">PRODUCT</div>
                  <div className="sm:col-span-2 text-right">PRICE</div>
                  <div className="sm:col-span-2 text-center">QUANTITY</div>
                  <div className="sm:col-span-2 text-right">SUBTOTAL</div>
                </div>

                {/* Items */}
                {items.map((item) => (
                  <div
                    key={item.productId}
                    className="p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center"
                  >
                    {/* Product visual & details */}
                    <div className="sm:col-span-6 flex items-center gap-4">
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
                      <div className="space-y-1 min-w-0">
                        <span className="text-[0.5625rem] font-mono tracking-widest text-[#96674C] uppercase block">
                          {item.category} · {item.collection}
                        </span>
                        <h3 className="text-base font-serif text-[#E8E3DA] font-light truncate">
                          {item.name}
                        </h3>
                        <div className="text-[0.625rem] font-mono text-[#8C8B88] space-y-0.5">
                          <div>PRODUCT ID: {item.productId}</div>
                          <div>AR ASSET: {item.arAssetId}</div>
                        </div>

                        {/* Direct AR Link back */}
                        <Link
                          href={`/ar-video?product=${item.productId}`}
                          className="inline-flex items-center gap-1.5 text-[0.5625rem] font-mono tracking-widest uppercase text-[#D1C5B1] hover:text-white pt-1"
                        >
                          <Camera className="w-3 h-3 text-[#96674C]" />
                          <span>RE-VIEW IN AR</span>
                        </Link>
                      </div>
                    </div>

                    {/* Unit Price */}
                    <div className="sm:col-span-2 sm:text-right font-mono text-xs text-[#D1C5B1]">
                      <span className="sm:hidden text-[0.625rem] text-[#8C8B88] mr-2 font-sans">
                        Price:
                      </span>
                      {item.currency} {item.price.toLocaleString()}
                    </div>

                    {/* Quantity Control */}
                    <div className="sm:col-span-2 flex sm:justify-center items-center gap-2">
                      <div className="flex items-center border border-white/10 bg-[#07080E]">
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                          className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors cursor-pointer"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="px-3 text-xs font-mono text-[#E8E3DA]">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                          className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors cursor-pointer"
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <button
                        onClick={() => removeItem(item.productId)}
                        className="p-2 text-[#8C8B88] hover:text-rose-400 transition-colors cursor-pointer"
                        title="Remove piece"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Line Subtotal */}
                    <div className="sm:col-span-2 sm:text-right font-mono text-sm font-semibold text-[#E8E3DA]">
                      <span className="sm:hidden text-[0.625rem] text-[#8C8B88] mr-2 font-sans">
                        Subtotal:
                      </span>
                      {item.currency} {(item.price * item.quantity).toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions row under table */}
              <div className="flex items-center justify-between p-4 bg-[#0B0C10] border border-white/10 text-xs font-mono">
                <button
                  onClick={clearCart}
                  className="text-[#8C8B88] hover:text-rose-400 transition-colors uppercase tracking-widest text-[0.625rem]"
                >
                  CLEAR ENTIRE CART
                </button>
                <Link
                  href="/products"
                  className="text-[#D1C5B1] hover:text-white uppercase tracking-widest text-[0.625rem] flex items-center gap-1.5"
                >
                  <span>+ ADD MORE PIECES</span>
                </Link>
              </div>
            </div>

            {/* Order Summary Deck (4 cols on lg) */}
            <div className="lg:col-span-4 space-y-6">
              <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
                <div className="border-b border-white/10 pb-4">
                  <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
                    ORDER VALUATION
                  </span>
                  <h2 className="text-2xl font-serif text-[#E8E3DA] font-light">
                    Commission Summary
                  </h2>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8C8B88]">Pieces ({itemCount})</span>
                    <span className="text-[#D1C5B1]">
                      {currency} {subtotal.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#8C8B88]">Delivery Method</span>
                    <span className="text-[#E8E3DA] text-[0.6875rem]">Atelier White-Glove</span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-[#8C8B88]">Freight Valuation</span>
                    <span className="text-emerald-400 uppercase tracking-widest text-[0.625rem]">
                      COMPLIMENTARY
                    </span>
                  </div>

                  <div className="pt-4 border-t border-white/10 flex items-baseline justify-between">
                    <span className="text-xs font-mono tracking-[0.24em] uppercase text-[#96674C]">
                      TOTAL VALUATION
                    </span>
                    <span className="text-2xl font-serif text-[#E8E3DA]">
                      {currency} {subtotal.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Checkout Trigger */}
                <div className="space-y-3 pt-2">
                  <Link
                    href="/checkout"
                    className="w-full py-4 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-[0.26em] uppercase font-semibold hover:bg-white transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                  >
                    <span>PROCEED TO CHECKOUT</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <p className="text-[0.5625rem] font-mono text-[#8C8B88] text-center leading-relaxed">
                    By proceeding, you agree to VÉRO Atelier bespoke commission terms and spatial validation integrity.
                  </p>
                </div>
              </div>

              {/* Guarantees Ledger */}
              <div className="bg-[#0B0C10] border border-white/10 p-6 space-y-4">
                <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#96674C]" />
                  COMMERCE CONTINUITY GUARANTEE
                </span>
                <div className="space-y-2 text-[0.625rem] font-mono text-[#8C8B88]">
                  <p>• True-to-scale AR asset identity preserved across checkout lifecycle.</p>
                  <p>• Stored in client session ledger with zero loss upon reload.</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

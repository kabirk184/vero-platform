"use client";

import React from "react";
import Link from "next/link";
import { useCart } from "@/context/cart-context";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Camera } from "lucide-react";

export const CartDrawer: React.FC = () => {
  const {
    items,
    itemCount,
    subtotal,
    currency,
    isCartDrawerOpen,
    closeCartDrawer,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isCartDrawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden select-none">
      {/* Backdrop */}
      <div
        onClick={closeCartDrawer}
        className="absolute inset-0 bg-[#07080E]/80 backdrop-blur-sm transition-opacity duration-300 animate-in fade-in"
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#0B0C10] border-l border-white/10 text-[#E8E3DA] flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
          {/* Header */}
          <div className="p-6 border-b border-white/10 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C] block">
                COMMERCE ATELIER
              </span>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-serif text-[#E8E3DA] font-light tracking-wide">
                  Your Cart
                </h2>
                <span className="px-2 py-0.5 text-[0.625rem] font-mono text-[#D1C5B1] bg-white/5 border border-white/10">
                  {itemCount} {itemCount === 1 ? "PIECE" : "PIECES"}
                </span>
              </div>
            </div>

            <button
              onClick={closeCartDrawer}
              className="p-2 border border-white/10 hover:border-white/30 text-[#8C8B88] hover:text-[#E8E3DA] transition-all cursor-pointer"
              aria-label="Close Cart"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Cart Items List */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 divide-y divide-white/5">
            {items.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="w-12 h-12 border border-white/10 flex items-center justify-center text-[#8C8B88]">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-serif text-[#E8E3DA]">Your cart is empty</p>
                  <p className="text-xs text-[#8C8B88] font-mono">
                    Explore our spatial architectural pieces in live AR.
                  </p>
                </div>
                <Link
                  href="/ar-video"
                  onClick={closeCartDrawer}
                  className="px-6 py-3 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-[0.22em] uppercase font-semibold hover:bg-white transition-all flex items-center gap-2"
                >
                  <Camera className="w-4 h-4" />
                  VIEW AR PIECE →
                </Link>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.productId} className="pt-6 first:pt-0 space-y-3">
                  <div className="flex gap-4">
                    {/* Visual Preview */}
                    <div className="relative w-20 h-20 bg-[#111216] border border-white/10 shrink-0 overflow-hidden">
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to architectural placeholder if thumbnail load fails
                          (e.target as HTMLImageElement).src = "/images/placeholder-furniture.svg";
                        }}
                      />
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-serif text-[#E8E3DA] truncate">
                          {item.name}
                        </h3>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="text-[#8C8B88] hover:text-rose-400 transition-colors p-1"
                          title="Remove item"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="text-[0.625rem] font-mono text-[#96674C] uppercase block">
                        {item.category.toUpperCase()} · {item.collection}
                      </span>

                      <div className="pt-1 flex items-center justify-between">
                        <span className="text-xs font-mono text-[#D1C5B1]">
                          {item.currency} {item.price.toLocaleString()}
                        </span>

                        {/* Quantity Controls */}
                        <div className="flex items-center border border-white/10 bg-[#07080E]">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="p-1.5 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors cursor-pointer"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2.5 text-xs font-mono text-[#E8E3DA]">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="p-1.5 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors cursor-pointer"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Subtotal line */}
                  <div className="flex items-center justify-between text-[0.625rem] font-mono text-[#8C8B88] pt-1">
                    <span>AR ASSET: {item.arAssetId}</span>
                    <span className="text-[#E8E3DA]">
                      SUBTOTAL: {item.currency} {(item.price * item.quantity).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer / Summary */}
          {items.length > 0 && (
            <div className="p-6 border-t border-white/10 bg-[#07080E] space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#8C8B88] uppercase tracking-wider">Subtotal</span>
                  <span className="text-[#D1C5B1]">
                    {currency} {subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#8C8B88] uppercase tracking-wider">Delivery Valuation</span>
                  <span className="text-emerald-400 uppercase tracking-widest text-[0.625rem]">
                    Calculated at Checkout
                  </span>
                </div>
                <div className="pt-2 border-t border-white/10 flex items-baseline justify-between">
                  <span className="text-xs font-mono uppercase tracking-[0.24em] text-[#96674C]">
                    TOTAL
                  </span>
                  <span className="text-xl font-serif text-[#E8E3DA]">
                    {currency} {subtotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <Link
                  href="/cart"
                  onClick={closeCartDrawer}
                  className="w-full py-3.5 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-[0.24em] uppercase font-semibold hover:bg-white transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <span>VIEW FULL CART &amp; CHECKOUT</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={closeCartDrawer}
                  className="w-full py-2.5 bg-transparent border border-white/10 hover:border-white/30 text-xs font-mono tracking-[0.2em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-all cursor-pointer text-center"
                >
                  CONTINUE BROWSING
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

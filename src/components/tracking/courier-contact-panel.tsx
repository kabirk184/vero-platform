"use client";

import React, { useState } from "react";
import { Phone, MessageSquare, Truck, ShieldAlert, User, Info, CheckCircle2 } from "lucide-react";

interface CourierContactPanelProps {
  deliveryMethodName: string;
  orderReference: string;
  isAssigned?: boolean;
}

export const CourierContactPanel: React.FC<CourierContactPanelProps> = ({
  deliveryMethodName,
  orderReference,
  isAssigned = false, // Honest source of truth: no courier assigned in demo mode
}) => {
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const handleAction = (type: "call" | "message") => {
    if (!isAssigned) {
      setActionNotice(
        type === "call"
          ? "Courier voice dispatch is inactive in demo mode. No live phone number has been dialed."
          : "Courier direct messaging is inactive in demo mode. No message was transmitted."
      );
      setTimeout(() => setActionNotice(null), 4500);
    }
  };

  return (
    <div className="bg-[#0B0C10] border border-white/10 p-6 md:p-8 space-y-6">
      {/* Header */}
      <div className="border-b border-white/10 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
            TRANSIT PERSONNEL
          </span>
          <h2 className="text-xl sm:text-2xl font-serif text-[#E8E3DA] font-light">
            Courier &amp; Delivery Partner
          </h2>
        </div>
        <span className="px-2.5 py-1 text-[0.5625rem] font-mono uppercase tracking-widest border border-amber-500/30 text-amber-300 bg-amber-950/20 self-start sm:self-auto">
          DEMO SIMULATION
        </span>
      </div>

      {isAssigned ? (
        // Future production layout when real courier is connected
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-[#111216] border border-white/15 flex items-center justify-center text-[#D1C5B1] overflow-hidden shrink-0">
              <User className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <span className="text-sm font-serif text-[#E8E3DA]">Atelier Transit Specialist</span>
              <div className="text-xs font-mono text-emerald-400">Assigned &amp; Active</div>
              <div className="text-[0.625rem] font-mono text-[#8C8B88]">Protocol: {deliveryMethodName}</div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => handleAction("call")}
              className="px-4 py-2.5 bg-[#E8E3DA] text-[#07080E] text-xs font-mono tracking-wider uppercase font-semibold hover:bg-white transition-all flex items-center gap-2 cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>CALL COURIER</span>
            </button>
            <button
              onClick={() => handleAction("message")}
              className="px-4 py-2.5 bg-transparent border border-white/20 text-[#E8E3DA] text-xs font-mono tracking-wider uppercase hover:bg-white/5 transition-all flex items-center gap-2 cursor-pointer"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>MESSAGE</span>
            </button>
          </div>
        </div>
      ) : (
        // Honest demo state when no courier is assigned
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 p-4 bg-[#07080E] border border-white/5">
            {/* Courier Profile Placeholder */}
            <div className="w-14 h-14 rounded-full bg-[#111216] border border-white/10 flex items-center justify-center text-[#8C8B88] shrink-0">
              <User className="w-6 h-6 stroke-[1.5]" />
            </div>

            <div className="space-y-1 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-serif text-[#E8E3DA]">Unassigned Partner</span>
                <span className="text-[0.5625rem] font-mono text-[#8C8B88] uppercase tracking-wider">
                  · Pending Atelier Dispatch
                </span>
              </div>
              <p className="text-xs text-[#8C8B88] font-sans leading-relaxed">
                Courier details will appear when a delivery partner is assigned.
              </p>
            </div>

            <div className="text-xs font-mono text-[#8C8B88] shrink-0 border-t sm:border-t-0 sm:border-l border-white/5 pt-2 sm:pt-0 sm:pl-4">
              <span className="block text-[0.5625rem] text-[#96674C] uppercase tracking-wider">TRANSPORT PROTOCOL</span>
              <span className="text-[#E8E3DA]">{deliveryMethodName}</span>
            </div>
          </div>

          {/* Action triggers with honest demo handling */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => handleAction("call")}
              className="px-4 py-2.5 bg-[#111216] border border-white/15 text-[#8C8B88] hover:text-[#E8E3DA] hover:border-white/30 text-xs font-mono tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer active:scale-98"
            >
              <Phone className="w-3.5 h-3.5 text-[#96674C]" />
              <span>CALL COURIER (DEMO)</span>
            </button>

            <button
              onClick={() => handleAction("message")}
              className="px-4 py-2.5 bg-[#111216] border border-white/15 text-[#8C8B88] hover:text-[#E8E3DA] hover:border-white/30 text-xs font-mono tracking-wider uppercase transition-all flex items-center gap-2 cursor-pointer active:scale-98"
            >
              <MessageSquare className="w-3.5 h-3.5 text-[#96674C]" />
              <span>MESSAGE COURIER (DEMO)</span>
            </button>

            <span className="text-[0.5625rem] font-mono text-[#8C8B88]">
              * Live contact links remain disabled until real GPS courier onboarding.
            </span>
          </div>

          {/* User Feedback Notice when action is triggered */}
          {actionNotice && (
            <div className="p-3 bg-[#111216] border border-amber-500/30 text-xs font-mono text-amber-300 flex items-start gap-2.5 animate-in fade-in duration-200">
              <Info className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
              <span>{actionNotice}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

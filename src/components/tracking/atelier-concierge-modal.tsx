"use client";

import React, { useState, useEffect, useCallback } from "react";
import { X, Mail, Copy, Check, MapPin, Clock, ExternalLink, ShieldCheck, Sparkles } from "lucide-react";

interface AtelierConciergeModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderReference: string;
  supportEmail?: string;
  pieceName?: string;
}

export const AtelierConciergeModal: React.FC<AtelierConciergeModalProps> = ({
  isOpen,
  onClose,
  orderReference,
  supportEmail = "concierge@vero-spatial.com",
  pieceName = "VÉRO SOFA 01",
}) => {
  const [copied, setCopied] = useState(false);
  const [emailTriggeredNotice, setEmailTriggeredNotice] = useState(false);

  // Keyboard accessibility: Close on Escape key
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    },
    [onClose]
  );

  useEffect(() => {
    if (isOpen) {
      window.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "unset";
    };
  }, [isOpen, handleKeyDown]);

  if (!isOpen) return null;

  const handleCopyOrderRef = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(orderReference);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  // Construct well-formed mailto link with encoded subject and reference in body
  const emailSubject = encodeURIComponent(`VÉRO Atelier Commission Inquiry · [${orderReference}]`);
  const emailBody = encodeURIComponent(
    `Dear VÉRO Atelier Concierge,\n\nI am inquiring regarding my commissioned architectural piece (${pieceName}).\n\nOrder Reference: ${orderReference}\n\nMy Inquiry Details:\n[Please enter your question regarding spatial placement, fabrication timeline, or white-glove arrival here]\n\nWarm regards,`
  );
  const mailtoUrl = `mailto:${supportEmail}?subject=${emailSubject}&body=${emailBody}`;

  const handleEmailClick = () => {
    setEmailTriggeredNotice(true);
    setTimeout(() => setEmailTriggeredNotice(false), 5000);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="concierge-modal-title"
      className="fixed inset-0 z-50 bg-[#07080E]/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 select-none"
    >
      <div className="bg-[#0B0C10] border border-white/15 max-w-lg w-full p-6 sm:p-8 space-y-6 relative animate-in fade-in zoom-in-95 duration-200 shadow-2xl">
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close Concierge Modal"
          className="absolute top-5 right-5 text-[#8C8B88] hover:text-white transition-colors cursor-pointer p-1"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-[0.625rem] font-mono tracking-[0.3em] uppercase text-[#96674C]">
              ATELIER CONCIERGE
            </span>
            <span className="text-white/20">/</span>
            <span className="text-[0.625rem] font-mono tracking-[0.2em] uppercase text-[#8C8B88]">
              STUDIO SERVICES
            </span>
          </div>
          <h3 id="concierge-modal-title" className="text-2xl sm:text-3xl font-serif font-light text-[#E8E3DA]">
            Commission Concierge
          </h3>
          <p className="text-xs text-[#8C8B88] font-sans leading-relaxed">
            Connect directly with our architectural spatial team for delivery scheduling, custom upholstery adjustments, or placement consultation.
          </p>
        </div>

        {/* Content details cards */}
        <div className="space-y-3.5 text-xs font-mono">
          {/* Order Reference with copy */}
          <div className="p-3.5 bg-[#07080E] border border-white/5 flex items-center justify-between gap-3">
            <div className="space-y-0.5 min-w-0">
              <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">
                COMMISSION REFERENCE
              </span>
              <span className="text-sm text-[#E8E3DA] font-semibold tracking-wider truncate block">
                {orderReference}
              </span>
            </div>
            <button
              onClick={handleCopyOrderRef}
              className="px-3 py-1.5 bg-[#111216] border border-white/10 hover:border-white/25 text-[#D1C5B1] hover:text-white transition-all flex items-center gap-1.5 shrink-0 text-[0.625rem] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span>COPIED</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3 text-[#96674C]" />
                  <span>COPY REF</span>
                </>
              )}
            </button>
          </div>

          {/* Email Concierge Action */}
          <div className="p-3.5 bg-[#07080E] border border-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[0.5625rem] text-[#8C8B88] uppercase block">
                CONFIGURED DIRECT EMAIL
              </span>
              <span className="text-[0.5625rem] text-emerald-400 uppercase">
                Active Mailto Link
              </span>
            </div>
            <a
              href={mailtoUrl}
              onClick={handleEmailClick}
              className="w-full py-2.5 px-4 bg-[#E8E3DA] hover:bg-white text-[#07080E] font-semibold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>EMAIL CONCIERGE DRAFT</span>
              <ExternalLink className="w-3 h-3 text-[#07080E]/70" />
            </a>
            <div className="text-[0.5625rem] text-[#8C8B88] text-center pt-0.5">
              Target address: <span className="text-[#D1C5B1]">{supportEmail}</span>
            </div>
          </div>

          {/* Notice after clicking email */}
          {emailTriggeredNotice && (
            <div className="p-3 bg-[#111216] border border-white/10 text-xs font-mono text-[#D1C5B1] leading-relaxed">
              Default email client opened with reference <span className="text-[#E8E3DA] font-semibold">[{orderReference}]</span>. (Please send the drafted email from your email client to complete your transmission).
            </div>
          )}

          {/* Studio Appointments Guidance */}
          <div className="p-3.5 bg-[#07080E] border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-[#E8E3DA]">
              <MapPin className="w-3.5 h-3.5 text-[#96674C] shrink-0" />
              <span className="text-xs font-serif font-medium">Studio Appointments &amp; Material Lab</span>
            </div>
            <p className="text-[0.6875rem] text-[#8C8B88] font-sans leading-relaxed">
              Private physical viewings and material palette inspections are scheduled by appointment at our Clifton Architecture Quarter studio in Karachi.
            </p>
            <div className="flex items-center gap-2 text-[0.625rem] text-[#8C8B88] pt-1">
              <Clock className="w-3 h-3 text-[#96674C]" />
              <span>Mon – Sat: 11:00 AM – 7:00 PM PKT</span>
            </div>
          </div>
        </div>

        {/* Footer Close */}
        <div className="pt-2">
          <button
            onClick={onClose}
            className="w-full py-3 bg-transparent border border-white/15 hover:border-white/30 text-[#8C8B88] hover:text-[#E8E3DA] text-xs font-mono tracking-widest uppercase transition-all cursor-pointer"
          >
            CLOSE WINDOW (ESC)
          </button>
        </div>
      </div>
    </div>
  );
};

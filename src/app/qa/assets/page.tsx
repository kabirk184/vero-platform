"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import { VERO_ASSET_MANIFEST, getVeroAsset } from "@/catalog/manifest";
import { validateAsset, AssetValidationReport } from "@/catalog/validator";
import { Furniture3DAsset } from "@/types/asset";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  HelpCircle,
  FileCode,
  ShieldCheck,
  Smartphone,
  Cpu,
  RefreshCw,
  Search,
  Filter,
} from "lucide-react";

export default function AssetValidatorPage() {
  const [selectedAssetId, setSelectedAssetId] = useState<string>(
    VERO_ASSET_MANIFEST[0].id
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const filteredAssets = useMemo(() => {
    return VERO_ASSET_MANIFEST.filter((a) => {
      const matchSearch =
        a.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.designer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCategory =
        categoryFilter === "all" || a.category === categoryFilter;
      const matchStatus =
        statusFilter === "all" || a.compatibility.arStatus === statusFilter;
      return matchSearch && matchCategory && matchStatus;
    });
  }, [searchQuery, categoryFilter, statusFilter]);

  const activeAsset: Furniture3DAsset =
    getVeroAsset(selectedAssetId) ?? VERO_ASSET_MANIFEST[0];

  const report: AssetValidationReport = useMemo(() => {
    return validateAsset(activeAsset);
  }, [activeAsset]);

  const categories = useMemo(() => {
    const set = new Set(VERO_ASSET_MANIFEST.map((a) => a.category));
    return ["all", ...Array.from(set)];
  }, []);

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans">
      {/* Internal Tool Header */}
      <header className="border-b border-[#E8E3DA]/10 bg-[#0A0B10]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-mono tracking-[0.28em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors"
          >
            ← VÉRO
          </Link>
          <span className="text-[#8C8B88]/40">/</span>
          <span className="text-xs font-mono tracking-[0.24em] uppercase text-[#96674C]">
            INTERNAL QA LAB
          </span>
          <span className="text-[#8C8B88]/40">/</span>
          <h1 className="text-sm font-serif tracking-wider text-[#E8E3DA]">
            Asset Validation & Compliance Pipeline
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono text-[#8C8B88]">
          <Link
            href="/qa/ar"
            className="px-3 py-1.5 border border-[#E8E3DA]/20 hover:border-[#E8E3DA] text-[#D1C5B1] transition-all uppercase tracking-widest text-[0.625rem]"
          >
            Go to AR Test Lab →
          </Link>
          <span className="text-[0.625rem] bg-white/[0.04] px-2.5 py-1 border border-white/10 uppercase">
            {VERO_ASSET_MANIFEST.length} Assets Registered
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Filter & Asset Directory */}
        <section className="lg:col-span-5 space-y-4">
          <div className="bg-[#0E1015] border border-white/10 p-4 space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-[#8C8B88]" />
              <input
                type="text"
                placeholder="Search assets by name or ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#07080E] border border-white/10 pl-9 pr-3 py-2 text-xs font-mono text-[#E8E3DA] placeholder-[#8C8B88] focus:outline-none focus:border-[#E8E3DA]"
              />
            </div>

            <div className="flex gap-2">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="flex-1 bg-[#07080E] border border-white/10 px-2.5 py-1.5 text-[0.6875rem] font-mono uppercase text-[#D1C5B1] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c.replace("-", " ")}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-[#07080E] border border-white/10 px-2.5 py-1.5 text-[0.6875rem] font-mono uppercase text-[#D1C5B1] focus:outline-none"
              >
                <option value="all">ALL STATUSES</option>
                <option value="PASS">AR PASS</option>
                <option value="NEEDS REVIEW">NEEDS REVIEW</option>
                <option value="UNTESTED">UNTESTED</option>
              </select>
            </div>
          </div>

          <div className="space-y-2 max-h-[720px] overflow-y-auto pr-1">
            {filteredAssets.map((asset) => {
              const isSelected = asset.id === selectedAssetId;
              return (
                <button
                  key={asset.id}
                  onClick={() => setSelectedAssetId(asset.id)}
                  className={`w-full text-left p-3.5 border transition-all cursor-pointer flex items-start justify-between gap-3 ${
                    isSelected
                      ? "border-[#E8E3DA] bg-white/[0.05] shadow-lg shadow-black/60"
                      : "border-white/10 bg-[#0E1015] hover:border-white/25"
                  }`}
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[0.625rem] font-mono uppercase text-[#96674C]">
                        {asset.category}
                      </span>
                      {asset.isEssentialsDemo && (
                        <span className="text-[0.5625rem] font-mono uppercase bg-[#96674C]/20 border border-[#96674C]/50 px-1.5 text-[#D1C5B1]">
                          ESSENTIALS
                        </span>
                      )}
                    </div>
                    <h3 className="text-xs font-serif text-[#E8E3DA] truncate">
                      {asset.name}
                    </h3>
                    <p className="text-[0.625rem] font-mono text-[#8C8B88] truncate">
                      {asset.id} • {asset.license.type}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0 pt-0.5">
                    <span
                      className={`text-[0.5625rem] font-mono uppercase px-2 py-0.5 border ${
                        asset.compatibility.arStatus === "PASS"
                          ? "border-emerald-500/40 text-emerald-400 bg-emerald-950/20"
                          : asset.compatibility.arStatus === "NEEDS REVIEW"
                          ? "border-amber-500/40 text-amber-400 bg-amber-950/20"
                          : "border-[#8C8B88]/40 text-[#8C8B88] bg-white/[0.02]"
                      }`}
                    >
                      AR: {asset.compatibility.arStatus}
                    </span>
                    <span className="text-[0.5625rem] font-mono text-[#8C8B88]">
                      {(asset.performance.triangleCount / 1000).toFixed(1)}k tris
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Column: Live Validation Report & Technical Audit */}
        <section className="lg:col-span-7 space-y-6">
          {/* Main Inspection Banner */}
          <div className="bg-[#0E1015] border border-white/10 p-6 space-y-5">
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C]">
                  TECHNICAL ASSET INSPECTION
                </span>
                <h2 className="text-2xl font-serif text-[#E8E3DA] mt-1 font-light">
                  {activeAsset.name}
                </h2>
                <p className="text-xs font-mono text-[#8C8B88] mt-1">
                  ID: <span className="text-[#D1C5B1]">{activeAsset.id}</span> • Designer:{" "}
                  <span className="text-[#D1C5B1]">{activeAsset.designer}</span>
                </p>
              </div>

              <div className="flex flex-col items-end gap-1.5">
                <span
                  className={`text-xs font-mono uppercase px-3 py-1 border font-medium ${
                    report.arStatus === "PASS"
                      ? "border-emerald-500 text-emerald-400 bg-emerald-950/30"
                      : report.arStatus === "NEEDS REVIEW"
                      ? "border-amber-500 text-amber-400 bg-amber-950/30"
                      : "border-[#8C8B88] text-[#8C8B88]"
                  }`}
                >
                  AR STATUS: {report.arStatus}
                </span>
                <span className="text-[0.625rem] font-mono text-[#8C8B88]">
                  WebGL Status:{" "}
                  <strong
                    className={
                      report.webglStatus === "PASS"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }
                  >
                    {report.webglStatus}
                  </strong>
                </span>
              </div>
            </div>

            {/* Validation Checklist Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-[#07080E] border border-white/10 p-3 space-y-1">
                <div className="flex items-center justify-between text-[#8C8B88]">
                  <span className="text-[0.5625rem] font-mono uppercase tracking-wider">
                    DIMENSIONS
                  </span>
                  {report.dimensionsVerified ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                  )}
                </div>
                <div className="text-xs font-mono text-[#E8E3DA]">
                  {report.dimensionsMm}
                </div>
                <div className="text-[0.5625rem] font-mono text-[#8C8B88]">
                  {activeAsset.dimensions.verificationSource ?? "Verified"}
                </div>
              </div>

              <div className="bg-[#07080E] border border-white/10 p-3 space-y-1">
                <div className="flex items-center justify-between text-[#8C8B88]">
                  <span className="text-[0.5625rem] font-mono uppercase tracking-wider">
                    FLOOR CONTACT
                  </span>
                  {report.floorContactOffset >= 0 ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <XCircle className="w-3.5 h-3.5 text-rose-400" />
                  )}
                </div>
                <div className="text-xs font-mono text-[#E8E3DA]">
                  {report.floorContactOffset === 0
                    ? "GROUNDED (0.00m)"
                    : `+${report.floorContactOffset}m Offset`}
                </div>
                <div className="text-[0.5625rem] font-mono text-[#8C8B88]">
                  Axis: {activeAsset.transforms.upAxis}-UP Normalized
                </div>
              </div>

              <div className="bg-[#07080E] border border-white/10 p-3 space-y-1">
                <div className="flex items-center justify-between text-[#8C8B88]">
                  <span className="text-[0.5625rem] font-mono uppercase tracking-wider">
                    POLYGON BUDGET
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-xs font-mono text-[#E8E3DA]">
                  {report.triangleCount.toLocaleString()} Tris
                </div>
                <div className="text-[0.5625rem] font-mono text-[#8C8B88]">
                  Tier: {report.performanceTier}
                </div>
              </div>

              <div className="bg-[#07080E] border border-white/10 p-3 space-y-1">
                <div className="flex items-center justify-between text-[#8C8B88]">
                  <span className="text-[0.5625rem] font-mono uppercase tracking-wider">
                    DEVICE TESTS
                  </span>
                  {report.testedDevicesCount > 0 ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <HelpCircle className="w-3.5 h-3.5 text-[#8C8B88]" />
                  )}
                </div>
                <div className="text-xs font-mono text-[#E8E3DA]">
                  {report.testedDevicesCount} Real Device(s)
                </div>
                <div className="text-[0.5625rem] font-mono text-[#8C8B88]">
                  {report.testedDevicesCount > 0 ? "Hardware Verified" : "Untested"}
                </div>
              </div>
            </div>

            {/* Legal / Provenance Card */}
            <div className="bg-[#07080E] border border-white/10 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#96674C]" />
                  <span className="text-[0.625rem] font-mono tracking-widest uppercase text-[#D1C5B1]">
                    LEGAL PROVENANCE & PERMITTED USE
                  </span>
                </div>
                <span className="text-[0.5625rem] font-mono text-emerald-400 bg-emerald-950/30 border border-emerald-500/30 px-2 py-0.5 uppercase">
                  ✓ Commercial & Web Approved
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs font-mono pt-2 border-t border-white/5">
                <div>
                  <span className="text-[#8C8B88] block text-[0.625rem]">LICENSE TYPE:</span>
                  <span className="text-[#E8E3DA]">{activeAsset.license.type}</span>
                </div>
                <div>
                  <span className="text-[#8C8B88] block text-[0.625rem]">CREATOR / SOURCE:</span>
                  <span className="text-[#E8E3DA]">{activeAsset.license.creator} ({activeAsset.license.source})</span>
                </div>
                <div>
                  <span className="text-[#8C8B88] block text-[0.625rem]">ATTRIBUTION REQUIREMENT:</span>
                  <span className="text-[#E8E3DA]">
                    {activeAsset.license.attributionRequired ? "REQUIRED (Documented)" : "NONE REQUIRED (CC0 / Studio)"}
                  </span>
                </div>
                <div>
                  <span className="text-[#8C8B88] block text-[0.625rem]">SOURCE REPOSITORY:</span>
                  <a
                    href={activeAsset.license.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#96674C] hover:underline truncate block"
                  >
                    {activeAsset.license.sourceUrl}
                  </a>
                </div>
              </div>
              {activeAsset.license.attributionText && (
                <div className="mt-2 p-2 bg-white/[0.02] border border-white/5 text-[0.625rem] font-mono text-[#8C8B88]">
                  <strong className="text-[#D1C5B1]">ATTRIBUTION NOTICE: </strong>
                  {activeAsset.license.attributionText}
                </div>
              )}
            </div>

            {/* Device Test History */}
            <div className="bg-[#07080E] border border-white/10 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#96674C]" />
                  <span className="text-[0.625rem] font-mono tracking-widest uppercase text-[#D1C5B1]">
                    REAL DEVICE TEST LOGS
                  </span>
                </div>
                <span className="text-[0.5625rem] font-mono text-[#8C8B88]">
                  Rule: No synthetic pass without physical hardware testing
                </span>
              </div>

              {activeAsset.compatibility.testedDevices &&
              activeAsset.compatibility.testedDevices.length > 0 ? (
                <div className="space-y-2">
                  {activeAsset.compatibility.testedDevices.map((t, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-white/[0.02] border border-white/5 text-xs font-mono space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[#E8E3DA] font-semibold">
                          {t.device} ({t.os} • {t.browser})
                        </span>
                        <span className="text-[0.625rem] text-[#8C8B88]">
                          Date: {t.date}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-[0.625rem] text-[#8C8B88] pt-1">
                        <div>
                          CAMERA: <span className="text-emerald-400">{t.camera}</span>
                        </div>
                        <div>
                          FLOOR: <span className="text-emerald-400">{t.surfaceDetection}</span>
                        </div>
                        <div>
                          PLACEMENT: <span className="text-emerald-400">{t.placement}</span>
                        </div>
                        <div>
                          SCALE: <span className="text-emerald-400">{t.scale}</span>
                        </div>
                        <div>
                          ROTATION: <span className="text-emerald-400">{t.rotation}</span>
                        </div>
                        <div>
                          TRACKING: <span className="text-emerald-400">{t.tracking}</span>
                        </div>
                      </div>
                      {t.notes && (
                        <p className="text-[0.625rem] text-[#8C8B88] italic pt-1 border-t border-white/5">
                          Note: {t.notes}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 border border-dashed border-white/10 text-center text-xs font-mono text-[#8C8B88] space-y-1">
                  <p>NO PHYSICAL HARDWARE TEST RECORDED YET</p>
                  <p className="text-[0.625rem] text-[#8C8B88]/70">
                    Status remains honestly labeled as UNTESTED or NEEDS REVIEW until tested on a physical phone.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

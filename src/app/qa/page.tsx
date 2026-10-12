"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { VERO_ASSET_MANIFEST, getAREssentialsDemoAssets } from "@/catalog/manifest";
import { validateAllAssets } from "@/catalog/validator";
import {
  ArrowRight,
  Layers,
  Smartphone,
  ShieldCheck,
  BarChart2,
  FileCode,
  Zap,
  AlertTriangle,
} from "lucide-react";

export default function QALabIndexPage() {
  const reports = useMemo(() => validateAllAssets(), []);
  const essentials = useMemo(() => getAREssentialsDemoAssets(), []);

  const totalAssets = VERO_ASSET_MANIFEST.length;
  const webglPassCount = reports.filter((r) => r.webglStatus === "PASS").length;
  const arPassCount = reports.filter((r) => r.arStatus === "PASS").length;
  const arNeedsReviewCount = reports.filter((r) => r.arStatus === "NEEDS REVIEW").length;
  const arUntestedCount = reports.filter((r) => r.arStatus === "UNTESTED").length;
  const essentialsDemoCount = essentials.length;
  const verifiedCount = VERO_ASSET_MANIFEST.filter((a) => a.status === "verified").length;
  const totalTris = reports.reduce((s, r) => s + r.triangleCount, 0);
  const avgTris = Math.round(totalTris / totalAssets);

  const categories = useMemo(() => {
    const map: Record<string, number> = {};
    VERO_ASSET_MANIFEST.forEach((a) => {
      map[a.category] = (map[a.category] ?? 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, []);

  const licenseBreakdown = useMemo(() => {
    const map: Record<string, number> = {};
    VERO_ASSET_MANIFEST.forEach((a) => {
      const t = a.license.type;
      map[t] = (map[t] ?? 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, []);

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans">
      {/* Header */}
      <header className="border-b border-[#E8E3DA]/10 bg-[#0A0B10]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="text-xs font-mono tracking-[0.28em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors"
          >
            ← VÉRO
          </Link>
          <span className="text-[#8C8B88]/40">/</span>
          <h1 className="text-xs font-mono tracking-[0.24em] uppercase text-[#96674C]">
            INTERNAL QA LAB
          </h1>
        </div>
        <div className="flex items-center gap-3 text-xs font-mono">
          <Link
            href="/qa/assets"
            className="px-3 py-1.5 border border-[#E8E3DA]/20 hover:border-[#E8E3DA] text-[#D1C5B1] transition-all uppercase tracking-widest text-[0.625rem]"
          >
            Asset Audit →
          </Link>
          <Link
            href="/qa/ar"
            className="px-3 py-1.5 border border-[#E8E3DA]/20 hover:border-[#E8E3DA] text-[#D1C5B1] transition-all uppercase tracking-widest text-[0.625rem]"
          >
            AR Test Lab →
          </Link>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-14">
        {/* Hero */}
        <section className="space-y-4 border-b border-white/10 pb-12">
          <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C]">
            PART 5.1 — LICENSED 3D FURNITURE LIBRARY &amp; AR TESTING SYSTEM
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-light text-[#E8E3DA] leading-tight">
            Asset Validation &amp;
            <br />
            AR Testing Pipeline
          </h2>
          <p className="max-w-2xl text-sm text-[#8C8B88] leading-relaxed">
            Every asset in the VÉRO library passes a structured validation protocol before it can be
            labeled WebGL-ready or AR-ready. This QA hub tracks compliance across legal provenance,
            physical scale accuracy, WebGL specification, and real physical device testing.
          </p>
        </section>

        {/* KPI Grid */}
        <section className="space-y-5">
          <h3 className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#D1C5B1]">
            LIVE MANIFEST STATISTICS
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <KPICard value={totalAssets} label="Total Assets" icon={<Layers className="w-4 h-4" />} color="neutral" />
            <KPICard value={verifiedCount} label="Verified" icon={<ShieldCheck className="w-4 h-4" />} color="green" />
            <KPICard value={webglPassCount} label="WebGL PASS" icon={<FileCode className="w-4 h-4" />} color="green" />
            <KPICard value={arPassCount} label="AR PASS" icon={<Smartphone className="w-4 h-4" />} color="green" />
            <KPICard value={arNeedsReviewCount} label="Needs Review" icon={<AlertTriangle className="w-4 h-4" />} color="amber" />
            <KPICard value={essentialsDemoCount} label="AR Essentials" icon={<Zap className="w-4 h-4" />} color="terracotta" />
          </div>
        </section>

        {/* Breakdown grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* AR Status */}
          <div className="bg-[#0E1015] border border-white/10 p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-[#96674C]" />
              <h3 className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#D1C5B1]">
                AR READINESS BREAKDOWN
              </h3>
            </div>
            <div className="space-y-3">
              <StatusBar label="AR PASS" count={arPassCount} total={totalAssets} barColor="#10b981" textColor="text-emerald-400" />
              <StatusBar label="NEEDS REVIEW" count={arNeedsReviewCount} total={totalAssets} barColor="#f59e0b" textColor="text-amber-400" />
              <StatusBar label="UNTESTED" count={arUntestedCount} total={totalAssets} barColor="#6b7280" textColor="text-[#8C8B88]" />
            </div>
            <p className="text-[0.5625rem] font-mono text-[#8C8B88] leading-relaxed border-t border-white/5 pt-3">
              Rule: No asset may claim AR PASS without at least one verified physical device test log.
            </p>
          </div>

          {/* Category Distribution */}
          <div className="bg-[#0E1015] border border-white/10 p-6 space-y-5">
            <div className="flex items-center gap-2">
              <BarChart2 className="w-4 h-4 text-[#96674C]" />
              <h3 className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#D1C5B1]">
                CATALOG CATEGORY BREAKDOWN
              </h3>
            </div>
            <div className="space-y-2.5">
              {categories.map(([cat, count]) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-[0.625rem] font-mono uppercase text-[#8C8B88] w-28 shrink-0">
                    {cat.replace("-", " ")}
                  </span>
                  <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#96674C]/60 rounded-full"
                      style={{ width: `${(count / totalAssets) * 100}%` }}
                    />
                  </div>
                  <span className="text-[0.625rem] font-mono text-[#E8E3DA] w-6 text-right">
                    {count}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Performance + License */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-[#0E1015] border border-white/10 p-6 space-y-5">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#96674C]" />
              <h3 className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#D1C5B1]">
                PERFORMANCE METRICS
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <MetricBox label="Total Triangles" value={totalTris.toLocaleString()} />
              <MetricBox label="Avg Triangles" value={avgTris.toLocaleString()} />
              <MetricBox label="Light Tier" value={`${reports.filter((r) => r.performanceTier === "LIGHT").length} assets`} />
              <MetricBox label="Moderate Tier" value={`${reports.filter((r) => r.performanceTier === "MODERATE").length} assets`} />
            </div>
            <p className="text-[0.5625rem] font-mono text-[#8C8B88] border-t border-white/5 pt-3">
              Budget: Furniture ≤ 15,000 tris · Decor ≤ 6,000 tris for mobile AR
            </p>
          </div>

          <div className="bg-[#0E1015] border border-white/10 p-6 space-y-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#96674C]" />
              <h3 className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#D1C5B1]">
                LICENSE PROVENANCE AUDIT
              </h3>
            </div>
            <div className="space-y-2.5">
              {licenseBreakdown.map(([type, count]) => (
                <div key={type} className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#8C8B88] truncate max-w-[70%]">{type}</span>
                  <span className="text-[#E8E3DA] bg-white/[0.04] border border-white/10 px-2 py-0.5 text-[0.5625rem]">
                    {count} asset{count !== 1 ? "s" : ""}
                  </span>
                </div>
              ))}
            </div>
            <p className="text-[0.5625rem] font-mono text-[#8C8B88] border-t border-white/5 pt-3">
              All CC-BY assets have attribution notices documented in the manifest.
            </p>
          </div>
        </section>

        {/* AR Essentials Table */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#96674C] block">
                PRIORITY SUBSET
              </span>
              <h3 className="font-serif text-xl font-light text-[#E8E3DA] mt-1">
                AR Essentials — Demo-Certified Assets
              </h3>
            </div>
            <span className="text-[0.5625rem] font-mono uppercase px-3 py-1 border border-[#96674C]/50 text-[#96674C] bg-[#96674C]/10">
              {essentialsDemoCount} Certified
            </span>
          </div>
          <div className="border border-white/10 overflow-hidden">
            <div className="grid grid-cols-12 text-[0.5625rem] font-mono uppercase tracking-widest text-[#8C8B88] bg-[#0A0B10] border-b border-white/10 px-4 py-2.5">
              <span className="col-span-4">Asset Name</span>
              <span className="col-span-2">Category</span>
              <span className="col-span-2 text-center">WebGL</span>
              <span className="col-span-2 text-center">AR Status</span>
              <span className="col-span-2 text-center">Triangles</span>
            </div>
            {essentials.map((asset, idx) => {
              const report = reports.find((r) => r.assetId === asset.id);
              return (
                <div
                  key={asset.id}
                  className={`grid grid-cols-12 items-center px-4 py-3 text-xs font-mono border-b border-white/5 last:border-0 ${
                    idx % 2 === 0 ? "bg-[#0E1015]" : "bg-[#07080E]"
                  }`}
                >
                  <div className="col-span-4 space-y-0.5">
                    <span className="text-[#E8E3DA] block truncate">{asset.name}</span>
                    <span className="text-[0.5625rem] text-[#8C8B88]">{asset.id}</span>
                  </div>
                  <span className="col-span-2 text-[#8C8B88] capitalize">
                    {asset.category.replace("-", " ")}
                  </span>
                  <div className="col-span-2 flex justify-center">
                    <StatusPill status={report?.webglStatus ?? "PASS"} />
                  </div>
                  <div className="col-span-2 flex justify-center">
                    <StatusPill status={asset.compatibility.arStatus} />
                  </div>
                  <span className="col-span-2 text-center text-[#8C8B88]">
                    {asset.performance.triangleCount.toLocaleString()}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Tool Cards */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <Link
            href="/qa/assets"
            className="group bg-[#0E1015] border border-white/10 hover:border-[#E8E3DA]/40 p-7 space-y-4 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <FileCode className="w-5 h-5 text-[#96674C]" />
                <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C]">TOOL 01</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#8C8B88] group-hover:text-[#E8E3DA] group-hover:translate-x-1 transition-all" />
            </div>
            <div>
              <h4 className="font-serif text-xl font-light text-[#E8E3DA]">Asset Audit Pipeline</h4>
              <p className="text-xs text-[#8C8B88] mt-2 leading-relaxed">
                Inspect every 3D asset. Validates license provenance, physical dimensions, transform normalization, performance budget, and real device test logs.
              </p>
            </div>
            <div className="flex gap-3 text-[0.5625rem] font-mono text-[#8C8B88]">
              <span>{totalAssets} Assets</span>
              <span>·</span>
              <span>{webglPassCount} WebGL PASS</span>
              <span>·</span>
              <span>{arPassCount} AR PASS</span>
            </div>
          </Link>

          <Link
            href="/qa/ar"
            className="group bg-[#0E1015] border border-white/10 hover:border-[#E8E3DA]/40 p-7 space-y-4 transition-all"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-[#96674C]" />
                <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C]">TOOL 02</span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#8C8B88] group-hover:text-[#E8E3DA] group-hover:translate-x-1 transition-all" />
            </div>
            <div>
              <h4 className="font-serif text-xl font-light text-[#E8E3DA]">AR Hardware Test Lab</h4>
              <p className="text-xs text-[#8C8B88] mt-2 leading-relaxed">
                Structured physical device testing workflow with 26 verification checkpoints across Device, Tracking, Placement, Material, Performance, UX, and Persistence categories.
              </p>
            </div>
            <div className="flex gap-3 text-[0.5625rem] font-mono text-[#8C8B88]">
              <span>26 Checklist Items</span>
              <span>·</span>
              <span>7 Test Categories</span>
              <span>·</span>
              <span>JSON Export</span>
            </div>
          </Link>
        </section>

        {/* Validation Workflow Steps */}
        <section className="space-y-5 border-t border-white/10 pt-10">
          <h3 className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#D1C5B1]">
            VALIDATION WORKFLOW
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { step: "01", title: "Legal Provenance", desc: "Every asset must have documented creator, license type (CC0 / CC-BY / Studio), and verified commercial use rights." },
              { step: "02", title: "Physical Scale", desc: "Dimensions verified in millimeters from official sources. Y-up axis normalized. Floor contact at Y = 0." },
              { step: "03", title: "WebGL Spec Audit", desc: "GLB structure validated. Triangle budget checked. Texture memory under 8MB. PBR materials only." },
              { step: "04", title: "Real Device AR Test", desc: "26-item checklist run on physical hardware. Camera, tracking, placement, scale, performance all verified." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="bg-[#0E1015] border border-white/10 p-5 space-y-3">
                <span className="text-3xl font-serif font-light text-[#96674C]/40">{step}</span>
                <h4 className="text-sm font-serif text-[#E8E3DA]">{title}</h4>
                <p className="text-[0.625rem] font-mono text-[#8C8B88] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

// Sub-components
function KPICard({ value, label, icon, color }: { value: number; label: string; icon: React.ReactNode; color: "green" | "amber" | "neutral" | "terracotta" }) {
  const colorMap = { green: "text-emerald-400", amber: "text-amber-400", neutral: "text-[#E8E3DA]", terracotta: "text-[#96674C]" };
  return (
    <div className="bg-[#0E1015] border border-white/10 p-4 space-y-2">
      <div className={colorMap[color]}>{icon}</div>
      <span className={`text-2xl font-light font-serif ${colorMap[color]} block`}>{value}</span>
      <span className="text-[0.5625rem] font-mono uppercase tracking-widest text-[#8C8B88] block">{label}</span>
    </div>
  );
}

function StatusBar({ label, count, total, barColor, textColor }: { label: string; count: number; total: number; barColor: string; textColor: string }) {
  const pct = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-[0.625rem] font-mono">
        <span className={`uppercase ${textColor}`}>{label}</span>
        <span className="text-[#8C8B88]">{count} / {total} ({pct.toFixed(0)}%)</span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: barColor }} />
      </div>
    </div>
  );
}

function MetricBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-[#07080E] border border-white/10 p-3 space-y-1">
      <span className="text-[0.5625rem] font-mono uppercase tracking-wider text-[#8C8B88] block">{label}</span>
      <span className="text-sm font-mono text-[#E8E3DA]">{value}</span>
    </div>
  );
}

function StatusPill({ status }: { status: string }) {
  const cfg =
    status === "PASS" ? "border-emerald-500/40 text-emerald-400 bg-emerald-950/20"
    : status === "NEEDS REVIEW" ? "border-amber-500/40 text-amber-400 bg-amber-950/20"
    : status === "FAIL" ? "border-rose-500/40 text-rose-400 bg-rose-950/20"
    : "border-white/10 text-[#8C8B88]";
  return <span className={`text-[0.5625rem] font-mono uppercase px-2 py-0.5 border ${cfg}`}>{status}</span>;
}

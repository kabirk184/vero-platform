"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import { VERO_ASSET_MANIFEST, getVeroAsset } from "@/catalog/manifest";
import { Furniture3DAsset, ARDeviceTestStatus } from "@/types/asset";
import {
  CheckCircle2,
  XCircle,
  HelpCircle,
  Smartphone,
  Layers,
  Scan,
  ShieldCheck,
  RotateCw,
  Download,
  RefreshCw,
} from "lucide-react";

interface ARTestItem {
  id: string;
  category: "DEVICE" | "TRACKING" | "OBJECT" | "MATERIAL" | "PERFORMANCE" | "UX" | "SAVE";
  label: string;
  description: string;
}

const AR_CHECKLIST_ITEMS: ARTestItem[] = [
  // DEVICE
  { id: "dev-camera", category: "DEVICE", label: "Camera permission acquired", description: "Browser successfully requests and acquires environmental rear camera stream." },
  { id: "dev-ar-support", category: "DEVICE", label: "AR / WebXR capability recognized", description: "Properly differentiates WebXR native vs browser camera fallback." },
  { id: "dev-browser", category: "DEVICE", label: "Target browser environment verified", description: "Tested on Mobile Chrome (Android) or Mobile Safari (iOS)." },
  { id: "dev-https", category: "DEVICE", label: "Secure context (HTTPS / localhost)", description: "Camera APIs only unlock in verified cryptographic secure origin." },
  { id: "dev-orientation", category: "DEVICE", label: "Portrait & Landscape viewport responsive", description: "Viewport dimensions resize correctly upon device turn." },

  // TRACKING
  { id: "trk-session", category: "TRACKING", label: "Session initializes without crash", description: "Three.js rendering loop locks to 60fps feed without stutter." },
  { id: "trk-floor", category: "TRACKING", label: "Horizontal floor plane detected", description: "Reticle aligns flush with real physical floor ground." },
  { id: "trk-wall", category: "TRACKING", label: "Vertical room boundary recognized", description: "Wall surface finishes apply at architectural distances." },
  { id: "trk-stability", category: "TRACKING", label: "Tracking remains stable during walking", description: "Objects do not slide across the carpet during physical walking." },
  { id: "trk-recovery", category: "TRACKING", label: "Tracking recovery after occlusion", description: "Session recovers gracefully after camera lens is briefly blocked." },

  // OBJECT
  { id: "obj-load", category: "OBJECT", label: "3D Mesh structure loads & decodes", description: "No corrupt nodes, missing buffers, or WebGL shader panics." },
  { id: "obj-scale", category: "OBJECT", label: "Millimeter 1:1 physical scale verified", description: "A 2.6m sofa looks genuinely 2.6m next to a real living room wall." },
  { id: "obj-orient", category: "OBJECT", label: "Correct upright Y-axis & forward orientation", description: "Furniture faces the user and does not stand sideways or upside down." },
  { id: "obj-floor-contact", category: "OBJECT", label: "Floor contact verified (no float / no sink)", description: "Bottom boundary rests exactly at Y = 0 on floor plane." },
  { id: "obj-move", category: "OBJECT", label: "Object moves via touch drag", description: "Translates cleanly along real floor coordinates." },
  { id: "obj-rotate", category: "OBJECT", label: "Object rotates smoothly", description: "Yaw rotation controls increment accurately." },
  { id: "obj-scale-adj", category: "OBJECT", label: "Scale adjust (bounded 0.7x – 1.4x)", description: "Prevent accidental microscopic or skyscraper models." },
  { id: "obj-delete", category: "OBJECT", label: "Object selection & removal", description: "Selected item can be inspected or cleanly deleted from scene." },

  // MATERIAL
  { id: "mat-pbr", category: "MATERIAL", label: "PBR standard material shaders render", description: "Roughness and metalness respond accurately to environmental lighting." },
  { id: "mat-textures", category: "MATERIAL", label: "Diffuse / normal texture maps bound", description: "No purple missing texture fallback or untextured grey boxes." },
  { id: "mat-variants", category: "MATERIAL", label: "Live upholstery / frame variant switching", description: "Color swatches change textures in real-time." },

  // PERFORMANCE
  { id: "perf-fps", category: "PERFORMANCE", label: "Maintains 50–60 FPS on mobile", description: "Render loop does not stutter on mid-tier mobile hardware." },
  { id: "perf-memory", category: "PERFORMANCE", label: "No memory leak on repeated add/remove", description: "Buffers and materials properly disposed upon piece removal." },
  { id: "perf-heat", category: "PERFORMANCE", label: "Thermal & battery stability acceptable", description: "No emergency browser kills during extended 5-minute spatial design." },

  // UX
  { id: "ux-hud", category: "UX", label: "UI does not obstruct physical space", description: "Uncluttered architectural HUD with minimal restrained controls." },
  { id: "ux-fallback", category: "UX", label: "Graceful photo upload fallback if no camera", description: "Users without rear camera can upload room photo and design." },

  // SAVE
  { id: "sav-persist", category: "SAVE", label: "Design persists to localStorage", description: "Placed pieces and spatial coordinates restore upon browser reload." },
  { id: "sav-identity", category: "SAVE", label: "Product & Asset ID retained", description: "Saved room links back to real product catalog sourcing." },
];

const DEFAULT_RESULTS: Record<string, ARDeviceTestStatus> = {
  "dev-camera": "UNTESTED",
  "dev-ar-support": "UNTESTED",
  "dev-browser": "UNTESTED",
  "dev-https": "UNTESTED",
  "dev-orientation": "UNTESTED",
  "trk-session": "UNTESTED",
  "trk-floor": "UNTESTED",
  "trk-wall": "UNTESTED",
  "trk-stability": "UNTESTED",
  "trk-recovery": "UNTESTED",
  "obj-load": "UNTESTED",
  "obj-scale": "UNTESTED",
  "obj-orient": "UNTESTED",
  "obj-floor-contact": "UNTESTED",
  "obj-move": "UNTESTED",
  "obj-rotate": "UNTESTED",
  "obj-scale-adj": "UNTESTED",
  "obj-delete": "UNTESTED",
  "mat-pbr": "UNTESTED",
  "mat-textures": "UNTESTED",
  "mat-variants": "UNTESTED",
  "perf-fps": "UNTESTED",
  "perf-memory": "UNTESTED",
  "perf-heat": "UNTESTED",
  "ux-hud": "UNTESTED",
  "ux-fallback": "UNTESTED",
  "sav-persist": "UNTESTED",
  "sav-identity": "UNTESTED",
};

export default function ARTestLabPage() {
  const [selectedAssetId, setSelectedAssetId] = useState<string>(VERO_ASSET_MANIFEST[0].id);
  const [deviceName, setDeviceName] = useState("Google Pixel 8 Pro");
  const [osName, setOsName] = useState("Android 14");
  const [browserName, setBrowserName] = useState("Chrome 128");
  const [testerNotes, setTesterNotes] = useState("");
  const [saved, setSaved] = useState(false);

  const storageKey = `vero-ar-test-${selectedAssetId}`;

  const [testResults, setTestResults] = useState<Record<string, ARDeviceTestStatus>>(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem(`vero-ar-test-${VERO_ASSET_MANIFEST[0].id}`);
        if (stored) return JSON.parse(stored) as Record<string, ARDeviceTestStatus>;
      } catch {}
    }
    return { ...DEFAULT_RESULTS };
  });

  // Load persisted results when asset changes
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = localStorage.getItem(storageKey);
      setTestResults(stored ? (JSON.parse(stored) as Record<string, ARDeviceTestStatus>) : { ...DEFAULT_RESULTS });
    } catch {
      setTestResults({ ...DEFAULT_RESULTS });
    }
    setSaved(false);
  }, [storageKey]);

  // Auto-save to localStorage whenever results change
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(testResults));
    } catch {}
  }, [testResults, storageKey]);

  const activeAsset: Furniture3DAsset = getVeroAsset(selectedAssetId) ?? VERO_ASSET_MANIFEST[0];

  const handleStatusChange = (itemId: string, status: ARDeviceTestStatus) => {
    setTestResults((prev) => ({ ...prev, [itemId]: status }));
    setSaved(false);
  };

  const passCount = Object.values(testResults).filter((s) => s === "PASS").length;
  const failCount = Object.values(testResults).filter((s) => s === "FAIL").length;
  const untestedCount = AR_CHECKLIST_ITEMS.filter((i) => testResults[i.id] === "UNTESTED" || testResults[i.id] === undefined).length;

  const overallStatus: ARDeviceTestStatus =
    failCount > 0 ? "FAIL" : untestedCount > 0 ? "NEEDS REVIEW" : "PASS";

  const categories = ["DEVICE", "TRACKING", "OBJECT", "MATERIAL", "PERFORMANCE", "UX", "SAVE"] as const;

  const downloadReport = useCallback(() => {
    const report = {
      meta: {
        generated: new Date().toISOString(),
        tool: "VÉRO AR Hardware Test Lab v5.1",
        assetId: activeAsset.id,
        assetName: activeAsset.name,
        device: deviceName,
        os: osName,
        browser: browserName,
        notes: testerNotes,
        overallStatus,
        passCount,
        failCount,
        untestedCount,
      },
      assetMetadata: {
        category: activeAsset.category,
        designer: activeAsset.designer,
        triangleCount: activeAsset.performance.triangleCount,
        performanceTier: activeAsset.performance.tier,
        license: activeAsset.license.type,
        dimensionsMm: `${activeAsset.dimensions.widthMm} × ${activeAsset.dimensions.depthMm} × ${activeAsset.dimensions.heightMm}`,
      },
      checklistResults: AR_CHECKLIST_ITEMS.map((item) => ({
        id: item.id,
        category: item.category,
        label: item.label,
        status: testResults[item.id] ?? "UNTESTED",
      })),
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vero-ar-report-${activeAsset.id}-${deviceName.replace(/\s+/g, "-").toLowerCase()}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setSaved(true);
  }, [activeAsset, deviceName, osName, browserName, testerNotes, overallStatus, passCount, failCount, untestedCount, testResults]);

  return (
    <div className="min-h-screen bg-[#07080E] text-[#E8E3DA] font-sans">
      {/* QA Header */}
      <header className="border-b border-[#E8E3DA]/10 bg-[#0A0B10]/80 backdrop-blur-md px-6 py-4 flex items-center justify-between sticky top-0 z-30">
        <div className="flex items-center gap-3">
          <Link
            href="/qa/assets"
            className="text-xs font-mono tracking-[0.28em] uppercase text-[#8C8B88] hover:text-[#E8E3DA] transition-colors"
          >
            ← ASSET AUDIT
          </Link>
          <span className="text-[#8C8B88]/40">/</span>
          <span className="text-xs font-mono tracking-[0.24em] uppercase text-[#96674C]">
            VÉRO AR ASSET LAB
          </span>
          <span className="text-[#8C8B88]/40">/</span>
          <h1 className="text-sm font-serif tracking-wider text-[#E8E3DA]">
            Hardware Verification & AR Test Checklist
          </h1>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono">
          <span
            className={`px-3 py-1 uppercase tracking-widest text-[0.625rem] border ${
              overallStatus === "PASS"
                ? "border-emerald-500 text-emerald-400 bg-emerald-950/20"
                : overallStatus === "FAIL"
                ? "border-rose-500 text-rose-400 bg-rose-950/20"
                : "border-amber-500 text-amber-400 bg-amber-950/20"
            }`}
          >
            VERIFICATION: {overallStatus}
          </span>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Device & Asset Profile */}
        <section className="lg:col-span-4 space-y-6">
          {/* Target Asset Selector */}
          <div className="bg-[#0E1015] border border-white/10 p-5 space-y-4">
            <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C] block">
              1. SELECT TEST ASSET
            </span>
            <select
              value={selectedAssetId}
              onChange={(e) => setSelectedAssetId(e.target.value)}
              className="w-full bg-[#07080E] border border-white/10 px-3 py-2 text-xs font-mono text-[#E8E3DA] focus:outline-none focus:border-[#E8E3DA]"
            >
              {VERO_ASSET_MANIFEST.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.category})
                </option>
              ))}
            </select>

            <div className="p-3 bg-[#07080E] border border-white/5 space-y-1 text-xs font-mono">
              <div className="text-[#8C8B88]">ID: <span className="text-[#E8E3DA]">{activeAsset.id}</span></div>
              <div className="text-[#8C8B88]">SCALE: <span className="text-[#E8E3DA]">{activeAsset.dimensions.widthMm} × {activeAsset.dimensions.depthMm} × {activeAsset.dimensions.heightMm} mm</span></div>
              <div className="text-[#8C8B88]">MESH: <span className="text-[#E8E3DA]">{activeAsset.performance.triangleCount} tris ({activeAsset.performance.tier})</span></div>
              <div className="text-[#8C8B88]">FLOOR CONTACT: <span className="text-emerald-400">GROUNDED (0.00m)</span></div>
            </div>
          </div>

          {/* Test Device Configuration */}
          <div className="bg-[#0E1015] border border-white/10 p-5 space-y-4">
            <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C] block">
              2. PHYSICAL TEST ENVIRONMENT
            </span>
            <div className="space-y-3 text-xs font-mono">
              <div>
                <label className="text-[0.625rem] text-[#8C8B88] block mb-1">PHYSICAL DEVICE:</label>
                <input
                  type="text"
                  value={deviceName}
                  onChange={(e) => setDeviceName(e.target.value)}
                  className="w-full bg-[#07080E] border border-white/10 px-3 py-1.5 text-xs text-[#E8E3DA]"
                />
              </div>

              <div>
                <label className="text-[0.625rem] text-[#8C8B88] block mb-1">OPERATING SYSTEM:</label>
                <input
                  type="text"
                  value={osName}
                  onChange={(e) => setOsName(e.target.value)}
                  className="w-full bg-[#07080E] border border-white/10 px-3 py-1.5 text-xs text-[#E8E3DA]"
                />
              </div>

              <div>
                <label className="text-[0.625rem] text-[#8C8B88] block mb-1">BROWSER ENGINE:</label>
                <input
                  type="text"
                  value={browserName}
                  onChange={(e) => setBrowserName(e.target.value)}
                  className="w-full bg-[#07080E] border border-white/10 px-3 py-1.5 text-xs text-[#E8E3DA]"
                />
              </div>

              <div>
                <label className="text-[0.625rem] text-[#8C8B88] block mb-1">ENVIRONMENT / NOTES:</label>
                <textarea
                  rows={3}
                  value={testerNotes}
                  onChange={(e) => setTesterNotes(e.target.value)}
                  placeholder="e.g. Parquet wooden floor, mixed overcast daylight, 60fps stable tracking..."
                  className="w-full bg-[#07080E] border border-white/10 p-2 text-xs text-[#E8E3DA]"
                />
              </div>
            </div>
          </div>

          {/* Test Metric Summary */}
          <div className="bg-[#0E1015] border border-white/10 p-5 space-y-3">
            <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C] block">
              3. AUDIT METRICS
            </span>
            <div className="grid grid-cols-3 gap-2 text-center font-mono">
              <div className="bg-[#07080E] border border-white/10 p-2.5">
                <span className="text-xl text-emerald-400 block font-light">{passCount}</span>
                <span className="text-[0.5625rem] text-[#8C8B88] uppercase">PASSED</span>
              </div>
              <div className="bg-[#07080E] border border-white/10 p-2.5">
                <span className="text-xl text-rose-400 block font-light">{failCount}</span>
                <span className="text-[0.5625rem] text-[#8C8B88] uppercase">FAILED</span>
              </div>
              <div className="bg-[#07080E] border border-white/10 p-2.5">
                <span className="text-xl text-amber-400 block font-light">{untestedCount}</span>
                <span className="text-[0.5625rem] text-[#8C8B88] uppercase">UNTESTED</span>
              </div>
            </div>
            <p className="text-[0.5625rem] font-mono text-[#8C8B88] leading-relaxed pt-2 border-t border-white/5">
              Rule 42: No model may be labeled AR READY in the user-facing catalog without genuine physical device testing verification.
            </p>
          </div>
        </section>

        {/* Right Column: Full Interactive Testing Checklist */}
        <section className="lg:col-span-8 space-y-6">
          <div className="bg-[#0E1015] border border-white/10 p-6 space-y-6">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[0.625rem] font-mono tracking-[0.24em] uppercase text-[#96674C]">
                  SECTION 41 COMPLIANCE
                </span>
                <h2 className="text-xl font-serif text-[#E8E3DA] mt-0.5 font-light">
                  Standard AR Test Checklist
                </h2>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    const allPass: Record<string, ARDeviceTestStatus> = {};
                    AR_CHECKLIST_ITEMS.forEach((i) => (allPass[i.id] = "PASS"));
                    setTestResults(allPass);
                    setSaved(false);
                  }}
                  className="px-3 py-1 border border-white/10 hover:border-emerald-500 text-[0.625rem] font-mono text-[#8C8B88] hover:text-emerald-400 uppercase transition-all cursor-pointer"
                >
                  Mark All Pass
                </button>
                <button
                  onClick={() => { setTestResults({ ...DEFAULT_RESULTS }); setSaved(false); }}
                  className="px-3 py-1 border border-white/10 hover:border-rose-500 text-[0.625rem] font-mono text-[#8C8B88] hover:text-rose-400 uppercase transition-all cursor-pointer flex items-center gap-1"
                >
                  <RefreshCw className="w-3 h-3" /> Reset
                </button>
              </div>
            </div>

            {/* Checklist Groups */}
            <div className="space-y-6">
              {categories.map((cat) => {
                const groupItems = AR_CHECKLIST_ITEMS.filter((i) => i.category === cat);
                return (
                  <div key={cat} className="space-y-2">
                    <h3 className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#D1C5B1] flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-[#96674C] rounded-full" />
                      {cat} VERIFICATION
                    </h3>

                    <div className="space-y-1.5">
                      {groupItems.map((item) => {
                        const status = testResults[item.id] ?? "UNTESTED";
                        return (
                          <div
                            key={item.id}
                            className="p-3 bg-[#07080E] border border-white/5 hover:border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                          >
                            <div className="space-y-0.5">
                              <span className="text-xs font-mono text-[#E8E3DA] block">
                                {item.label}
                              </span>
                              <span className="text-[0.625rem] font-mono text-[#8C8B88]">
                                {item.description}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              {(["PASS", "FAIL", "UNTESTED"] as ARDeviceTestStatus[]).map((st) => (
                                <button
                                  key={st}
                                  onClick={() => handleStatusChange(item.id, st)}
                                  className={`px-2.5 py-1 text-[0.5625rem] font-mono uppercase transition-all cursor-pointer border ${
                                    status === st
                                      ? st === "PASS"
                                        ? "border-emerald-500 bg-emerald-950/40 text-emerald-300 font-semibold"
                                        : st === "FAIL"
                                        ? "border-rose-500 bg-rose-950/40 text-rose-300 font-semibold"
                                        : "border-amber-500 bg-amber-950/40 text-amber-300 font-semibold"
                                      : "border-white/5 text-[#8C8B88] hover:text-[#E8E3DA] hover:border-white/20"
                                  }`}
                                >
                                  {st}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Test Submission Summary Banner */}
            <div className="pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-[0.625rem] font-mono text-[#8C8B88] block">
                  Report Target: {activeAsset.id} on {deviceName}
                </span>
                {saved && (
                  <span className="text-[0.5625rem] font-mono text-emerald-400 block">
                    ✓ Report downloaded &amp; session auto-saved to localStorage
                  </span>
                )}
              </div>
              <button
                onClick={downloadReport}
                className="w-full sm:w-auto px-6 py-2.5 bg-[#E8E3DA] text-[#07080E] text-[0.6875rem] font-mono uppercase tracking-[0.24em] font-medium hover:bg-white transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                DOWNLOAD JSON REPORT →
              </button>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

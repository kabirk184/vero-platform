"use client";

import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  Navigation as NavIcon,
  MapPin,
  Compass,
  Layers,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Info,
  Shield,
  Truck,
} from "lucide-react";

// Illustrative demo coordinates (normalized 0..1000 coordinate space mapped to real SVG Mercator projection)
// Origin: VÉRO Atelier & Fabrication Studio (Clifton Architecture Quarter)
// Destination: Client Residential Commission Destination (Sea View / Defence Enclave)
export interface Waypoint {
  x: number;
  y: number;
  name: string;
  sublabel: string;
}

export const ATELIER_ORIGIN: Waypoint = {
  x: 180,
  y: 680,
  name: "VÉRO Main Atelier & Studio",
  sublabel: "Clifton Block 4, Karachi",
};

export const RESIDENTIAL_DESTINATION: Waypoint = {
  x: 820,
  y: 260,
  name: "Residential Spatial Commission",
  sublabel: "Client Commission Destination",
};

// Illustrative scenic architectural transit waypoints
export const ROUTE_PATH_POINTS: { x: number; y: number }[] = [
  { x: 180, y: 680 },
  { x: 260, y: 620 },
  { x: 310, y: 560 },
  { x: 340, y: 490 },
  { x: 420, y: 460 },
  { x: 490, y: 440 },
  { x: 550, y: 390 },
  { x: 620, y: 360 },
  { x: 710, y: 310 },
  { x: 770, y: 280 },
  { x: 820, y: 260 },
];

interface DeliveryMapProps {
  orderReference: string;
  deliveryMethodName: string;
  destinationAddress?: string;
  destinationCity?: string;
}

export const DeliveryMap: React.FC<DeliveryMapProps> = ({
  orderReference,
  deliveryMethodName,
  destinationAddress,
  destinationCity,
}) => {
  const [progress, setProgress] = useState(0.42); // Start along transit route for immediate aesthetic demonstration
  const [isPlaying, setIsPlaying] = useState(true);
  const [speedMultiplier, setSpeedMultiplier] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panOffset, setPanOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [hoveredWaypoint, setHoveredWaypoint] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Check reduced-motion preference
  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Compute total route length & segmented interpolation
  const segments = useMemo(() => {
    const list: { start: { x: number; y: number }; end: { x: number; y: number }; len: number }[] = [];
    let totalLen = 0;
    for (let i = 0; i < ROUTE_PATH_POINTS.length - 1; i++) {
      const p1 = ROUTE_PATH_POINTS[i];
      const p2 = ROUTE_PATH_POINTS[i + 1];
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.sqrt(dx * dx + dy * dy);
      list.push({ start: p1, end: p2, len });
      totalLen += len;
    }
    return { list, totalLen };
  }, []);

  // Compute position & bearing at progress (0..1)
  const courierState = useMemo(() => {
    const targetDist = progress * segments.totalLen;
    let accumulated = 0;

    for (const seg of segments.list) {
      if (accumulated + seg.len >= targetDist || seg === segments.list[segments.list.length - 1]) {
        const segProgress = seg.len === 0 ? 0 : Math.min(1, Math.max(0, (targetDist - accumulated) / seg.len));
        const x = seg.start.x + (seg.end.x - seg.start.x) * segProgress;
        const y = seg.start.y + (seg.end.y - seg.start.y) * segProgress;
        const angle = Math.atan2(seg.end.y - seg.start.y, seg.end.x - seg.start.x) * (180 / Math.PI);
        return { x, y, angle };
      }
      accumulated += seg.len;
    }

    const last = ROUTE_PATH_POINTS[ROUTE_PATH_POINTS.length - 1];
    return { x: last.x, y: last.y, angle: 0 };
  }, [progress, segments]);

  // Construct SVG path string
  const svgRoutePath = useMemo(() => {
    return ROUTE_PATH_POINTS.reduce((acc, pt, idx) => {
      return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
    }, "");
  }, []);

  // Construct traversed path for highlight
  const svgTraversedPath = useMemo(() => {
    const targetDist = progress * segments.totalLen;
    let accumulated = 0;
    const pts: { x: number; y: number }[] = [ROUTE_PATH_POINTS[0]];

    for (const seg of segments.list) {
      if (accumulated + seg.len <= targetDist) {
        pts.push(seg.end);
        accumulated += seg.len;
      } else {
        const segProgress = seg.len === 0 ? 0 : Math.min(1, Math.max(0, (targetDist - accumulated) / seg.len));
        pts.push({
          x: seg.start.x + (seg.end.x - seg.start.x) * segProgress,
          y: seg.start.y + (seg.end.y - seg.start.y) * segProgress,
        });
        break;
      }
    }

    return pts.reduce((acc, pt, idx) => {
      return idx === 0 ? `M ${pt.x} ${pt.y}` : `${acc} L ${pt.x} ${pt.y}`;
    }, "");
  }, [progress, segments]);

  // Safe animation loop (no memory leaks)
  useEffect(() => {
    if (prefersReducedMotion || !isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    const tick = (time: number) => {
      if (lastTimeRef.current !== null) {
        const delta = (time - lastTimeRef.current) / 1000;
        // Complete full traversal in ~28 seconds at 1x speed
        const cycleSpeed = 0.035 * speedMultiplier;
        setProgress((prev) => {
          const next = prev + delta * cycleSpeed;
          return next >= 1 ? 0 : next;
        });
      }
      lastTimeRef.current = time;
      animationFrameRef.current = requestAnimationFrame(tick);
    };

    animationFrameRef.current = requestAnimationFrame(tick);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isPlaying, speedMultiplier, prefersReducedMotion]);

  // Mouse pan handling
  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setPanOffset({
      x: Math.max(-200, Math.min(200, e.clientX - dragStart.x)),
      y: Math.max(-150, Math.min(150, e.clientY - dragStart.y)),
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  // Reset viewport zoom/pan
  const resetView = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
  };

  return (
    <div className="bg-[#0B0C10] border border-white/10 overflow-hidden flex flex-col relative select-none">
      {/* Top Map Header HUD */}
      <div className="p-4 sm:p-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#07080E]/90 backdrop-blur-sm z-20">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-[#96674C] animate-pulse" />
          <span className="text-[0.625rem] font-mono tracking-[0.28em] uppercase text-[#E8E3DA]">
            TRANSIT TELEMETRY · METROPOLITAN CARTOGRAPHY
          </span>
          <span className="text-[#8C8B88]/40">/</span>
          <span className="px-2 py-0.5 text-[0.5625rem] font-mono tracking-widest uppercase border border-amber-500/30 text-amber-300 bg-amber-950/30">
            DEMO SIMULATION
          </span>
        </div>

        {/* Playback & Viewport Quick Actions */}
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-[#111216] border border-white/10">
            <button
              onClick={() => setIsPlaying(!isPlaying)}
              title={isPlaying ? "Pause Simulation" : "Resume Simulation"}
              className="p-2 text-[#E8E3DA] hover:text-white transition-colors cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setProgress(0)}
              title="Restart Simulation Route"
              className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors border-l border-white/10 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setSpeedMultiplier((prev) => (prev === 1 ? 2 : prev === 2 ? 0.5 : 1))}
              title="Toggle Telemetry Speed"
              className="px-2.5 py-1.5 text-[0.625rem] font-mono text-[#D1C5B1] hover:text-white transition-colors border-l border-white/10 cursor-pointer"
            >
              {speedMultiplier}x
            </button>
          </div>

          <div className="flex items-center bg-[#111216] border border-white/10">
            <button
              onClick={() => setZoomLevel((z) => Math.min(2.0, z + 0.25))}
              title="Zoom In"
              className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel((z) => Math.max(0.75, z - 0.25))}
              title="Zoom Out"
              className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors border-l border-white/10 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={resetView}
              title="Recenter Map View"
              className="p-2 text-[#8C8B88] hover:text-[#E8E3DA] transition-colors border-l border-white/10 cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Interactive Map Viewport */}
      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        className={`relative w-full h-[400px] sm:h-[480px] md:h-[540px] bg-[#07080E] overflow-hidden ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
      >
        {/* Subtle Architectural Grid Lines */}
        <div className="absolute inset-0 pointer-events-none opacity-20 bg-[linear-gradient(to_right,#e8e3da08_1px,transparent_1px),linear-gradient(to_bottom,#e8e3da08_1px,transparent_1px)] bg-[size:48px_48px]" />

        {/* Scalable & Pannable SVG World */}
        <div
          className="absolute inset-0 transition-transform duration-75 ease-out"
          style={{
            transform: `translate(${panOffset.x}px, ${panOffset.y}px) scale(${zoomLevel})`,
            transformOrigin: "center center",
          }}
        >
          <svg
            viewBox="0 0 1000 900"
            className="w-full h-full overflow-visible"
            preserveAspectRatio="xMidYMid meet"
          >
            <defs>
              {/* Luxury gold/champagne route gradient */}
              <linearGradient id="routeGradient" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#96674C" stopOpacity="0.3" />
                <stop offset="50%" stopColor="#D1C5B1" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#E8E3DA" stopOpacity="1" />
              </linearGradient>

              {/* Traversed route glow filter */}
              <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Simulated Coastal/City Topography outlines */}
            <g opacity="0.12" stroke="#E8E3DA" strokeWidth="1" fill="none">
              {/* Arabian Sea coastline contour */}
              <path d="M 50 900 C 150 780, 220 720, 280 640 C 350 550, 410 500, 520 450 C 640 400, 780 320, 950 200" />
              {/* Major metropolitan arterial roads */}
              <path d="M 100 680 L 900 680" strokeDasharray="4 6" />
              <path d="M 450 100 L 450 850" strokeDasharray="4 6" />
              <path d="M 180 850 L 180 400 L 700 150" strokeDasharray="3 8" />
              <path d="M 300 200 L 850 750" strokeDasharray="2 10" />
              <circle cx="500" cy="450" r="280" strokeDasharray="2 8" />
              <circle cx="500" cy="450" r="160" strokeDasharray="1 6" />
            </g>

            {/* Geographical City labels */}
            <g fill="#8C8B88" opacity="0.35" fontSize="11" fontFamily="monospace" letterSpacing="0.25em">
              <text x="90" y="820">ARABIAN SEA COASTLINE</text>
              <text x="320" y="600">CLIFTON SECTOR</text>
              <text x="560" y="470">METROPOLITAN ARTERY</text>
              <text x="740" y="210">DEFENCE / SEA VIEW</text>
            </g>

            {/* Planned Baseline Route (Dashed Ivory Line) */}
            <path
              d={svgRoutePath}
              fill="none"
              stroke="#E8E3DA"
              strokeWidth="2.5"
              strokeDasharray="6 8"
              opacity="0.35"
              strokeLinecap="round"
            />

            {/* Actively Traversed Route (Solid Luminous Champagne) */}
            <path
              d={svgTraversedPath}
              fill="none"
              stroke="url(#routeGradient)"
              strokeWidth="4"
              strokeLinecap="round"
              filter="url(#routeGlow)"
            />

            {/* Intermediate Transit Waypoint Nodes */}
            {ROUTE_PATH_POINTS.slice(1, -1).map((pt, idx) => (
              <circle
                key={idx}
                cx={pt.x}
                cy={pt.y}
                r="3"
                fill="#111216"
                stroke="#D1C5B1"
                strokeWidth="1.5"
                opacity="0.6"
              />
            ))}

            {/* ORIGIN PIN: VÉRO Atelier & Fabrication Studio */}
            <g
              transform={`translate(${ATELIER_ORIGIN.x}, ${ATELIER_ORIGIN.y})`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredWaypoint("origin")}
              onMouseLeave={() => setHoveredWaypoint(null)}
            >
              <circle r="18" fill="#96674C" opacity="0.15" />
              <circle r="9" fill="#07080E" stroke="#96674C" strokeWidth="2.5" />
              <circle r="3.5" fill="#E8E3DA" />

              {/* Waypoint Flag Label */}
              <g transform="translate(16, -12)">
                <rect
                  x="-2"
                  y="-14"
                  width="180"
                  height="34"
                  fill="#0B0C10"
                  stroke="#96674C"
                  strokeWidth="0.8"
                  opacity="0.9"
                />
                <text x="8" y="0" fill="#E8E3DA" fontSize="9" fontFamily="monospace" letterSpacing="0.2em">
                  DISPATCH ORIGIN
                </text>
                <text x="8" y="12" fill="#8C8B88" fontSize="8" fontFamily="sans-serif">
                  VÉRO Atelier &amp; Studio
                </text>
              </g>
            </g>

            {/* DESTINATION PIN: Client Residential Location */}
            <g
              transform={`translate(${RESIDENTIAL_DESTINATION.x}, ${RESIDENTIAL_DESTINATION.y})`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredWaypoint("destination")}
              onMouseLeave={() => setHoveredWaypoint(null)}
            >
              <circle r="22" fill="#D1C5B1" opacity="0.12" />
              <circle r="10" fill="#07080E" stroke="#D1C5B1" strokeWidth="2.5" />
              <circle r="4" fill="#96674C" />

              {/* Waypoint Flag Label */}
              <g transform="translate(-195, -12)">
                <rect
                  x="-2"
                  y="-14"
                  width="190"
                  height="34"
                  fill="#0B0C10"
                  stroke="#D1C5B1"
                  strokeWidth="0.8"
                  opacity="0.9"
                />
                <text x="8" y="0" fill="#E8E3DA" fontSize="9" fontFamily="monospace" letterSpacing="0.2em">
                  COMMISSION DESTINATION
                </text>
                <text x="8" y="12" fill="#8C8B88" fontSize="8" fontFamily="sans-serif">
                  {destinationCity ? `${destinationCity} Residence` : "Client Residence"}
                </text>
              </g>
            </g>

            {/* LIVE SIMULATED COURIER TELEMETRY MARKER */}
            <g transform={`translate(${courierState.x}, ${courierState.y})`}>
              {/* Pulse rings */}
              <circle r="16" fill="#D1C5B1" opacity="0.2" className="animate-ping" />
              <circle r="12" fill="#0B0C10" stroke="#E8E3DA" strokeWidth="2" />

              {/* Directional Courier Arrow rotated to match tangent bearing */}
              <g transform={`rotate(${courierState.angle})`}>
                <polygon points="5,0 -4,-4 -2,0 -4,4" fill="#96674C" />
              </g>

              {/* Floating Live Telemetry Badge */}
              <g transform="translate(18, -18)">
                <rect
                  x="-2"
                  y="-12"
                  width="130"
                  height="26"
                  fill="#07080E"
                  stroke="#E8E3DA"
                  strokeWidth="0.6"
                  opacity="0.95"
                />
                <circle cx="6" cy="1" r="2.5" fill="#4ade80" />
                <text x="14" y="2" fill="#E8E3DA" fontSize="8" fontFamily="monospace" letterSpacing="0.18em">
                  COURIER EN ROUTE
                </text>
                <text x="14" y="9" fill="#8C8B88" fontSize="7" fontFamily="monospace">
                  {Math.round(progress * 100)}% route complete
                </text>
              </g>
            </g>
          </svg>
        </div>

        {/* Floating In-Map Telemetry Hud (Bottom Left) */}
        <div className="absolute bottom-4 left-4 z-20 pointer-events-none max-w-xs space-y-1">
          <div className="p-3 bg-[#07080E]/90 border border-white/10 backdrop-blur-md pointer-events-auto space-y-1">
            <div className="flex items-center justify-between text-[0.5625rem] font-mono">
              <span className="text-[#8C8B88] uppercase tracking-wider">SIMULATED TRANSIT PROGRESS</span>
              <span className="text-[#D1C5B1] font-semibold">{Math.round(progress * 100)}%</span>
            </div>
            {/* Visual scrub bar */}
            <div className="w-full h-1 bg-white/10 overflow-hidden">
              <div
                className="h-full bg-[#E8E3DA] transition-all duration-150"
                style={{ width: `${progress * 100}%` }}
              />
            </div>
            <div className="text-[0.5625rem] font-mono text-[#8C8B88] pt-0.5 truncate">
              Sector: Metropolitan Transit Corridor · Clifton / Sea View
            </div>
          </div>
        </div>

        {/* Floating Map Attribution / Disclaimer (Bottom Right) */}
        <div className="absolute bottom-3 right-4 z-20 pointer-events-none">
          <span className="text-[0.5625rem] font-mono text-[#8C8B88]/60 bg-[#07080E]/70 px-2 py-1 border border-white/5">
            Illustrative route simulation · VÉRO Atelier GIS
          </span>
        </div>
      </div>

      {/* Bottom Map Status Readout Strip */}
      <div className="p-4 bg-[#07080E] border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <Truck className="w-4 h-4 text-[#96674C]" />
          <span className="text-[#8C8B88] uppercase tracking-wider text-[0.625rem]">DISPATCH PROTOCOL:</span>
          <span className="text-[#E8E3DA]">{deliveryMethodName}</span>
        </div>

        <div className="flex items-center gap-4 text-[0.625rem] text-[#8C8B88]">
          <span>• Origin: Clifton Atelier Studio</span>
          <span>• Destination: {destinationAddress || "Client Address, Karachi"}</span>
          <span className="text-emerald-400">Telemetry Active</span>
        </div>
      </div>
    </div>
  );
};

"use client";
import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Plus, Trash2, Pencil, Copy, Check, X, Sun, CloudSun, Cloud,
  LayoutDashboard, ZoomIn, ZoomOut, Maximize2, Home, ChevronDown, ChevronUp,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface GardenBed {
  id: number;
  name: string;
  widthFt: number;
  lengthFt: number;
  orientation: string;
  sunlight: string;
  soilType: string;
  raised: boolean;
  notes: string | null;
  colorHex: string;
  positionX: number;
  positionY: number;
}

interface SiteLayout {
  id: number;
  propertyWidthFt: number;
  propertyLengthFt: number;
  houseWidthFt: number | null;
  houseLengthFt: number | null;
  housePositionX: number;
  housePositionY: number;
}

const DEFAULT_SITE: Omit<SiteLayout, "id"> = {
  propertyWidthFt: 60,
  propertyLengthFt: 100,
  houseWidthFt: null,
  houseLengthFt: null,
  housePositionX: 0,
  housePositionY: 0,
};

const BED_COLOURS = [
  "#4a7c59", "#6b9e7a", "#8fbc8f", "#7a9e7e",
  "#c8a97a", "#b5895a", "#9e7a5a", "#7a5c3a",
  "#5a7a9e", "#7a8fbc", "#9e5a7a", "#bc7a8f",
];

const sunlightConfig: Record<string, { label: string; icon: React.ElementType; colour: string }> = {
  full_sun:       { label: "Full sun",       icon: Sun,      colour: "text-amber-500" },
  partial_shade:  { label: "Partial shade",  icon: CloudSun, colour: "text-amber-400" },
  full_shade:     { label: "Full shade",     icon: Cloud,    colour: "text-stone-400" },
};

// Orientation label map (blueprint uses inline SVG arrows instead of icons)
const orientationLabel: Record<string, string> = {
  north: "N", south: "S", east: "E", west: "W", mixed: "",
};

const emptyForm = {
  name: "", widthFt: 4, lengthFt: 8,
  orientation: "mixed", sunlight: "full_sun",
  soilType: "loamy", raised: false, notes: "", colorHex: BED_COLOURS[0],
  positionX: 10, positionY: 10,
};

// ─── Blueprint SVG (zoomable) ─────────────────────────────────────────────────
// Coordinate space: 1 SVG unit = 1 foot.
// Zoom & pan are achieved by manipulating the viewBox.

interface ViewBox { x: number; y: number; w: number; h: number }

const CANVAS_W = 600;
const CANVAS_H = 400;
const DEFAULT_VB: ViewBox = { x: -2, y: -2, w: 50, h: 34 }; // show ~50×34 ft by default
const MIN_VB_W = 6;   // max zoom-in: 6 ft wide
const MAX_VB_W = 200; // max zoom-out: 200 ft wide
const ZOOM_FACTOR = 0.15;

function fitViewBox(beds: GardenBed[], site?: Omit<SiteLayout, "id"> | null): ViewBox {
  const pad = 2;
  // Gather all bounding points: beds + property boundary
  const allX: number[] = [];
  const allY: number[] = [];
  for (const b of beds) {
    allX.push(b.positionX, b.positionX + b.widthFt);
    allY.push(b.positionY, b.positionY + b.lengthFt);
  }
  if (site) {
    allX.push(0, site.propertyWidthFt);
    allY.push(0, site.propertyLengthFt);
    if (site.houseWidthFt && site.houseLengthFt) {
      allX.push(site.housePositionX, site.housePositionX + site.houseWidthFt);
      allY.push(site.housePositionY, site.housePositionY + site.houseLengthFt);
    }
  }
  if (!allX.length) return DEFAULT_VB;

  const minX = Math.min(...allX) - pad;
  const minY = Math.min(...allY) - pad;
  const maxX = Math.max(...allX) + pad;
  const maxY = Math.max(...allY) + pad;
  const w = maxX - minX;
  const h = maxY - minY;
  const canvasRatio = CANVAS_W / CANVAS_H;
  const contentRatio = w / h;
  if (contentRatio > canvasRatio) {
    const newH = w / canvasRatio;
    return { x: minX, y: minY - (newH - h) / 2, w, h: newH };
  } else {
    const newW = h * canvasRatio;
    return { x: minX - (newW - w) / 2, y: minY, w: newW, h };
  }
}

function Blueprint({ beds, site, selected, onSelect, onMove }: {
  beds: GardenBed[];
  site: Omit<SiteLayout, "id"> | null;
  selected: number | null;
  onSelect: (id: number) => void;
  onMove: (id: number, x: number, y: number) => void;
}) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [vb, setVb] = useState<ViewBox>(DEFAULT_VB);

  // Drag-to-move-bed state
  const bedDrag = useRef<{ id: number; ox: number; oy: number; bx: number; by: number } | null>(null);
  // Pan state
  const panDrag = useRef<{ ox: number; oy: number; vbx: number; vby: number } | null>(null);

  // Fit all content (beds + site boundary) into view
  const fitAll = () => setVb(fitViewBox(beds, site));
  // Zoom in/out centred on canvas middle
  const zoomBy = (factor: number) => {
    setVb(v => {
      const cx = v.x + v.w / 2;
      const cy = v.y + v.h / 2;
      const newW = Math.min(MAX_VB_W, Math.max(MIN_VB_W, v.w * factor));
      const newH = newW * (CANVAS_H / CANVAS_W);
      return { x: cx - newW / 2, y: cy - newH / 2, w: newW, h: newH };
    });
  };

  // Convert a client-space point to SVG/world coordinates
  function clientToWorld(cx: number, cy: number): { x: number; y: number } {
    const svg = svgRef.current!;
    const rect = svg.getBoundingClientRect();
    return {
      x: vb.x + ((cx - rect.left) / rect.width)  * vb.w,
      y: vb.y + ((cy - rect.top)  / rect.height) * vb.h,
    };
  }

  function onMouseDown(e: React.MouseEvent) {
    // Don't intercept bed drag starts — those are handled in the bed's onMouseDown
    if ((e.target as SVGElement).closest("[data-bed]")) return;
    e.preventDefault();
    const w = clientToWorld(e.clientX, e.clientY);
    panDrag.current = { ox: w.x, oy: w.y, vbx: vb.x, vby: vb.y };
  }

  function startBedDrag(e: React.MouseEvent, bed: GardenBed) {
    e.preventDefault();
    e.stopPropagation();
    const w = clientToWorld(e.clientX, e.clientY);
    bedDrag.current = { id: bed.id, ox: w.x, oy: w.y, bx: bed.positionX, by: bed.positionY };
    onSelect(bed.id);
  }

  function onMouseMove(e: React.MouseEvent) {
    if (bedDrag.current) {
      const w = clientToWorld(e.clientX, e.clientY);
      const dx = w.x - bedDrag.current.ox;
      const dy = w.y - bedDrag.current.oy;
      onMove(
        bedDrag.current.id,
        Math.max(0, Math.round((bedDrag.current.bx + dx) * 2) / 2),
        Math.max(0, Math.round((bedDrag.current.by + dy) * 2) / 2),
      );
    } else if (panDrag.current) {
      const w = clientToWorld(e.clientX, e.clientY);
      // Pan: world point under cursor should stay at its original position
      setVb(v => ({
        ...v,
        x: panDrag.current!.vbx + (panDrag.current!.ox - w.x),
        y: panDrag.current!.vby + (panDrag.current!.oy - w.y),
      }));
    }
  }

  function stopDrag() {
    bedDrag.current = null;
    panDrag.current = null;
  }

  // Mouse-wheel zoom, centred on the cursor position
  function onWheel(e: React.WheelEvent) {
    e.preventDefault();
    const w = clientToWorld(e.clientX, e.clientY);
    const factor = e.deltaY > 0 ? 1 + ZOOM_FACTOR : 1 - ZOOM_FACTOR;
    setVb(v => {
      const newW = Math.min(MAX_VB_W, Math.max(MIN_VB_W, v.w * factor));
      const newH = newW * (CANVAS_H / CANVAS_W);
      // Zoom towards cursor: keep the world point under cursor fixed
      const ratioW = (w.x - v.x) / v.w;
      const ratioH = (w.y - v.y) / v.h;
      return {
        x: w.x - ratioW * newW,
        y: w.y - ratioH * newH,
        w: newW,
        h: newH,
      };
    });
  }

  // Grid: draw lines at every 1ft in world space, clipped to viewBox
  const gridLines: React.ReactNode[] = [];
  const startX = Math.floor(vb.x);
  const startY = Math.floor(vb.y);
  const endX = Math.ceil(vb.x + vb.w);
  const endY = Math.ceil(vb.y + vb.h);
  // Only draw grid lines if zoomed in enough (avoid thousands of lines when zoomed out)
  const showGrid = vb.w < 80;
  if (showGrid) {
    for (let gx = startX; gx <= endX; gx++) {
      gridLines.push(
        <line key={`vx${gx}`} x1={gx} y1={vb.y} x2={gx} y2={vb.y + vb.h}
          stroke="#e2e8e0" strokeWidth={vb.w / 400} />
      );
    }
    for (let gy = startY; gy <= endY; gy++) {
      gridLines.push(
        <line key={`hy${gy}`} x1={vb.x} y1={gy} x2={vb.x + vb.w} y2={gy}
          stroke="#e2e8e0" strokeWidth={vb.w / 400} />
      );
    }
  }

  // Axis labels every 5 ft along bottom and left edges
  const axisLabels: React.ReactNode[] = [];
  const labelStep = vb.w > 80 ? 10 : vb.w > 40 ? 5 : 2;
  const labelFontSize = vb.w / 50;
  for (let lx = Math.ceil(vb.x / labelStep) * labelStep; lx < vb.x + vb.w; lx += labelStep) {
    axisLabels.push(
      <text key={`lx${lx}`} x={lx} y={vb.y + vb.h - labelFontSize * 0.3}
        textAnchor="middle" fontSize={labelFontSize} fill="#b0b8c1" fontFamily="monospace">
        {lx}ft
      </text>
    );
  }
  for (let ly = Math.ceil(vb.y / labelStep) * labelStep; ly < vb.y + vb.h; ly += labelStep) {
    axisLabels.push(
      <text key={`ly${ly}`} x={vb.x + labelFontSize * 0.3} y={ly}
        dominantBaseline="middle" fontSize={labelFontSize} fill="#b0b8c1" fontFamily="monospace">
        {ly}ft
      </text>
    );
  }

  // Compass labels anchored to canvas edges (in world coords)
  const compassFontSize = vb.w / 35;
  const compassLabels = [
    { label: "N", x: vb.x + vb.w / 2, y: vb.y + compassFontSize },
    { label: "S", x: vb.x + vb.w / 2, y: vb.y + vb.h - compassFontSize * 0.5 },
    { label: "W", x: vb.x + compassFontSize,            y: vb.y + vb.h / 2 },
    { label: "E", x: vb.x + vb.w - compassFontSize,     y: vb.y + vb.h / 2 },
  ];

  // Font sizes that scale with zoom
  const bedLabelSize = vb.w / 40;
  const bedDimSize   = vb.w / 60;
  const selectionPad = vb.w / 150;

  const pct = Math.round((DEFAULT_VB.w / vb.w) * 100);

  return (
    <div className="rounded-xl overflow-hidden border border-stone-200 bg-stone-50 select-none">
      {/* Toolbar */}
      <div className="bg-stone-100 border-b border-stone-200 px-3 py-2 flex items-center gap-2">
        <LayoutDashboard className="w-4 h-4 text-stone-500 flex-shrink-0" />
        <span className="text-xs font-medium text-stone-600 uppercase tracking-wide">Garden Blueprint</span>

        <div className="ml-auto flex items-center gap-1">
          <span className="text-xs text-stone-400 mr-2 tabular-nums">{pct}%</span>
          <button onClick={() => zoomBy(1 - ZOOM_FACTOR)}
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-stone-200 transition-colors text-stone-500"
            title="Zoom in (or scroll up)">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={() => zoomBy(1 + ZOOM_FACTOR)}
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-stone-200 transition-colors text-stone-500"
            title="Zoom out (or scroll down)">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button onClick={fitAll}
            className="w-7 h-7 rounded flex items-center justify-center hover:bg-stone-200 transition-colors text-stone-500"
            title="Fit all beds">
            <Maximize2 className="w-4 h-4" />
          </button>
          <span className="text-xs text-stone-400 ml-2 hidden sm:block">
            Scroll to zoom · drag canvas to pan · drag bed to move
          </span>
        </div>
      </div>

      {/* SVG canvas */}
      <svg
        ref={svgRef}
        width="100%"
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        style={{ display: "block", height: `${CANVAS_H}px`, cursor: panDrag.current ? "grabbing" : "grab" }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={stopDrag}
        onMouseLeave={stopDrag}
        onWheel={onWheel}
      >
        {/* Background */}
        <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill="#f8f7f4" />

        {/* Property boundary */}
        {site && (
          <g style={{ pointerEvents: "none" }}>
            {/* Lawn / yard fill */}
            <rect x={0} y={0}
              width={site.propertyWidthFt} height={site.propertyLengthFt}
              fill="#e8f5e2" fillOpacity={0.6}
              stroke="#6aab4f" strokeWidth={vb.w / 200}
              strokeDasharray={`${vb.w / 40} ${vb.w / 80}`}
              rx={vb.w / 300}
            />
            {/* Property dimension labels */}
            <text
              x={site.propertyWidthFt / 2} y={-labelFontSize * 0.8}
              textAnchor="middle" fontSize={labelFontSize * 0.9}
              fill="#6aab4f" fontFamily="monospace" fontWeight="600">
              {site.propertyWidthFt} ft
            </text>
            <text
              x={-labelFontSize * 0.8} y={site.propertyLengthFt / 2}
              textAnchor="middle" dominantBaseline="middle"
              fontSize={labelFontSize * 0.9}
              fill="#6aab4f" fontFamily="monospace" fontWeight="600"
              transform={`rotate(-90, ${-labelFontSize * 0.8}, ${site.propertyLengthFt / 2})`}>
              {site.propertyLengthFt} ft
            </text>
            {/* "PROPERTY" label top-right corner */}
            <text
              x={site.propertyWidthFt - vb.w / 300} y={labelFontSize * 1.1}
              textAnchor="end" fontSize={labelFontSize * 0.75}
              fill="#6aab4f" fontFamily="monospace" opacity={0.7}>
              PROPERTY
            </text>
          </g>
        )}

        {/* House footprint */}
        {site?.houseWidthFt && site.houseLengthFt && (
          <g style={{ pointerEvents: "none" }}>
            {/* House shadow */}
            <rect
              x={site.housePositionX + vb.w / 300}
              y={site.housePositionY + vb.w / 300}
              width={site.houseWidthFt} height={site.houseLengthFt}
              fill="rgba(0,0,0,0.08)" rx={vb.w / 200}
            />
            {/* House fill */}
            <rect
              x={site.housePositionX} y={site.housePositionY}
              width={site.houseWidthFt} height={site.houseLengthFt}
              fill="#c8c4be" stroke="#9b978f"
              strokeWidth={vb.w / 300} rx={vb.w / 200}
            />
            {/* Roof hatch pattern */}
            <rect
              x={site.housePositionX} y={site.housePositionY}
              width={site.houseWidthFt} height={site.houseLengthFt}
              fill="none" stroke="rgba(255,255,255,0.4)"
              strokeWidth={vb.w / 120}
              strokeDasharray={`${vb.w / 70} ${vb.w / 70}`}
              rx={vb.w / 200}
            />
            {/* House label */}
            <text
              x={site.housePositionX + site.houseWidthFt / 2}
              y={site.housePositionY + site.houseLengthFt / 2 - bedLabelSize * 0.5}
              textAnchor="middle" dominantBaseline="middle"
              fontSize={Math.min(bedLabelSize, site.houseWidthFt / 5)}
              fill="white" fontWeight="700" fontFamily="system-ui">
              HOUSE
            </text>
            <text
              x={site.housePositionX + site.houseWidthFt / 2}
              y={site.housePositionY + site.houseLengthFt / 2 + bedLabelSize * 0.7}
              textAnchor="middle" dominantBaseline="middle"
              fontSize={Math.min(bedDimSize, site.houseWidthFt / 7)}
              fill="rgba(255,255,255,0.75)" fontFamily="monospace">
              {site.houseWidthFt}×{site.houseLengthFt} ft
            </text>
          </g>
        )}

        {/* Grid lines */}
        {gridLines}

        {/* Axis labels */}
        {axisLabels}

        {/* Origin marker */}
        <circle cx={0} cy={0} r={vb.w / 200} fill="#cbd5e1" />

        {/* Compass */}
        {compassLabels.map(({ label, x, y }) => (
          <text key={label} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
            fontSize={compassFontSize} fill="#94a3b8" fontFamily="monospace" fontWeight="700"
            style={{ pointerEvents: "none" }}>
            {label}
          </text>
        ))}

        {/* Beds */}
        {beds.map(bed => {
          const { positionX: bx, positionY: by, widthFt: bw, lengthFt: bh } = bed;
          const isSelected = selected === bed.id;
          const pad = selectionPad;

          return (
            <g key={bed.id} data-bed={bed.id} onMouseDown={e => startBedDrag(e, bed)}
              style={{ cursor: "move" }}>
              {/* Drop shadow */}
              <rect x={bx + vb.w / 200} y={by + vb.w / 200}
                width={bw} height={bh} rx={vb.w / 200}
                fill="rgba(0,0,0,0.10)" style={{ pointerEvents: "none" }} />
              {/* Fill */}
              <rect x={bx} y={by} width={bw} height={bh} rx={vb.w / 200}
                fill={bed.colorHex} fillOpacity={0.88}
                stroke={isSelected ? "#f59e0b" : "rgba(255,255,255,0.4)"}
                strokeWidth={isSelected ? vb.w / 150 : vb.w / 400} />
              {/* Raised-bed hatch */}
              {bed.raised && (
                <rect x={bx} y={by} width={bw} height={bh} rx={vb.w / 200}
                  fill="none" stroke="rgba(255,255,255,0.25)"
                  strokeWidth={vb.w / 100} strokeDasharray={`${vb.w / 80} ${vb.w / 80}`}
                  style={{ pointerEvents: "none" }} />
              )}
              {/* Name label */}
              <text x={bx + bw / 2} y={by + bh / 2 - (bh > bedLabelSize * 2 ? bedLabelSize * 0.6 : 0)}
                textAnchor="middle" dominantBaseline="middle"
                fontSize={Math.min(bedLabelSize, bw / (bed.name.length * 0.6), bh * 0.4)}
                fill="white" fontWeight="700" fontFamily="system-ui"
                style={{ pointerEvents: "none" }}>
                {bed.name}
              </text>
              {/* Dimension label (only if bed is large enough) */}
              {bw > vb.w / 12 && bh > vb.h / 10 && (
                <text x={bx + bw / 2} y={by + bh / 2 + bedLabelSize * 0.8}
                  textAnchor="middle" dominantBaseline="middle"
                  fontSize={Math.min(bedDimSize, bw / 6)}
                  fill="rgba(255,255,255,0.75)" fontFamily="monospace"
                  style={{ pointerEvents: "none" }}>
                  {bed.widthFt}×{bed.lengthFt} ft
                </text>
              )}
              {/* Selection ring */}
              {isSelected && (
                <rect x={bx - pad} y={by - pad} width={bw + pad * 2} height={bh + pad * 2}
                  rx={vb.w / 150}
                  fill="none" stroke="#f59e0b" strokeWidth={vb.w / 200}
                  strokeDasharray={`${vb.w / 60} ${vb.w / 120}`}
                  style={{ pointerEvents: "none" }} />
              )}
            </g>
          );
        })}

        {beds.length === 0 && (
          <text x={vb.x + vb.w / 2} y={vb.y + vb.h / 2}
            textAnchor="middle" dominantBaseline="middle"
            fontSize={vb.w / 30} fill="#94a3b8" fontFamily="system-ui"
            style={{ pointerEvents: "none" }}>
            Add your first bed to see it on the blueprint
          </text>
        )}
      </svg>
    </div>
  );
}

// ─── Bed Form ─────────────────────────────────────────────────────────────────
function BedForm({
  initial, onSave, onCancel,
}: {
  initial: Partial<GardenBed> & typeof emptyForm;
  onSave: (data: typeof emptyForm) => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState(initial);
  const set = (k: keyof typeof emptyForm, v: unknown) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="col-span-2">
        <Label>Bed name *</Label>
        <Input placeholder="e.g. Raised Bed 1, Front Border" value={form.name}
          onChange={e => set("name", e.target.value)} className="mt-1" />
      </div>

      <div>
        <Label>Width (ft)</Label>
        <Input type="number" min={0.5} step={0.5} value={form.widthFt}
          onChange={e => set("widthFt", parseFloat(e.target.value) || 1)} className="mt-1" />
      </div>
      <div>
        <Label>Length (ft)</Label>
        <Input type="number" min={0.5} step={0.5} value={form.lengthFt}
          onChange={e => set("lengthFt", parseFloat(e.target.value) || 1)} className="mt-1" />
      </div>

      <div>
        <Label>Orientation</Label>
        <Select value={form.orientation} onValueChange={v => set("orientation", v)}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="north">North-facing</SelectItem>
            <SelectItem value="south">South-facing</SelectItem>
            <SelectItem value="east">East-facing</SelectItem>
            <SelectItem value="west">West-facing</SelectItem>
            <SelectItem value="mixed">Mixed / varies</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Sunlight</Label>
        <Select value={form.sunlight} onValueChange={v => set("sunlight", v)}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="full_sun">Full sun (6+ hrs)</SelectItem>
            <SelectItem value="partial_shade">Partial shade (3–6 hrs)</SelectItem>
            <SelectItem value="full_shade">Full shade (&lt;3 hrs)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label>Soil type</Label>
        <Select value={form.soilType} onValueChange={v => set("soilType", v)}>
          <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="loamy">Loamy (ideal)</SelectItem>
            <SelectItem value="sandy">Sandy</SelectItem>
            <SelectItem value="clay">Clay</SelectItem>
            <SelectItem value="chalky">Chalky</SelectItem>
            <SelectItem value="peaty">Peaty</SelectItem>
            <SelectItem value="silty">Silty</SelectItem>
            <SelectItem value="compost">Rich compost mix</SelectItem>
            <SelectItem value="unknown">Not sure</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-3 mt-5">
        <input type="checkbox" id="raised" checked={form.raised}
          onChange={e => set("raised", e.target.checked)} className="w-4 h-4 accent-green-700" />
        <Label htmlFor="raised">Raised bed</Label>
      </div>

      <div className="col-span-2">
        <Label>Colour on blueprint</Label>
        <div className="flex gap-2 mt-1 flex-wrap">
          {BED_COLOURS.map(c => (
            <button
              key={c} type="button"
              onClick={() => set("colorHex", c)}
              className={cn(
                "w-7 h-7 rounded-md border-2 transition-transform hover:scale-110",
                form.colorHex === c ? "border-stone-800 scale-110" : "border-transparent"
              )}
              style={{ backgroundColor: c }}
              title={c}
            />
          ))}
        </div>
      </div>

      <div className="col-span-2">
        <Label>Notes</Label>
        <Textarea placeholder="What grows well here, problems, history…"
          value={form.notes} onChange={e => set("notes", e.target.value)}
          className="mt-1" rows={2} />
      </div>

      <div className="col-span-2 flex gap-2 pt-1">
        <Button size="sm" onClick={() => onSave(form)} disabled={!form.name.trim()} className="gap-1">
          <Check className="w-3 h-3" /> Save bed
        </Button>
        <Button size="sm" variant="ghost" onClick={onCancel}>Cancel</Button>
      </div>
    </div>
  );
}

// ─── Site Layout Panel ────────────────────────────────────────────────────────
function SiteLayoutPanel({
  site, onSave,
}: {
  site: Omit<SiteLayout, "id"> | null;
  onSave: (data: Omit<SiteLayout, "id">) => void;
}) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<Omit<SiteLayout, "id">>(site ?? DEFAULT_SITE);
  const set = <K extends keyof typeof form>(k: K, v: typeof form[K]) =>
    setForm(f => ({ ...f, [k]: v }));
  const num = (v: string) => parseFloat(v) || 0;

  // Sync when parent site changes (first load)
  useEffect(() => {
    if (site) setForm(site);
  }, [site]);

  return (
    <Card className="mb-6">
      <button
        className="w-full px-5 py-4 flex items-center gap-3 text-left hover:bg-stone-50 transition-colors rounded-xl"
        onClick={() => setOpen(o => !o)}
      >
        <Home className="w-4 h-4 text-stone-500 flex-shrink-0" />
        <div className="flex-1">
          <span className="font-medium text-green-900 text-sm">Property & House</span>
          {site ? (
            <span className="ml-3 text-xs text-stone-400">
              {site.propertyWidthFt}×{site.propertyLengthFt} ft property
              {site.houseWidthFt && site.houseLengthFt
                ? ` · ${site.houseWidthFt}×${site.houseLengthFt} ft house`
                : ""}
            </span>
          ) : (
            <span className="ml-3 text-xs text-stone-400">Click to configure</span>
          )}
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-stone-400" /> : <ChevronDown className="w-4 h-4 text-stone-400" />}
      </button>

      {open && (
        <CardContent className="pt-0 pb-5 px-5 border-t border-stone-100">
          <p className="text-xs text-stone-400 mb-4 mt-3">
            Define your property boundary and house footprint. These appear as reference layers on the blueprint — the property as a dashed green outline, the house as a gray filled shape.
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">Property boundary</p>
            </div>
            <div>
              <Label>Width (ft)</Label>
              <Input type="number" min={1} step={1} className="mt-1"
                value={form.propertyWidthFt}
                onChange={e => set("propertyWidthFt", num(e.target.value))} />
            </div>
            <div>
              <Label>Depth (ft)</Label>
              <Input type="number" min={1} step={1} className="mt-1"
                value={form.propertyLengthFt}
                onChange={e => set("propertyLengthFt", num(e.target.value))} />
            </div>

            <div className="col-span-2 mt-2">
              <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">House footprint <span className="font-normal normal-case text-stone-400">(optional)</span></p>
            </div>
            <div>
              <Label>House width (ft)</Label>
              <Input type="number" min={0} step={1} placeholder="e.g. 40" className="mt-1"
                value={form.houseWidthFt ?? ""}
                onChange={e => set("houseWidthFt", e.target.value ? num(e.target.value) : null)} />
            </div>
            <div>
              <Label>House depth (ft)</Label>
              <Input type="number" min={0} step={1} placeholder="e.g. 30" className="mt-1"
                value={form.houseLengthFt ?? ""}
                onChange={e => set("houseLengthFt", e.target.value ? num(e.target.value) : null)} />
            </div>
            <div>
              <Label>Position X (ft from left)</Label>
              <Input type="number" min={0} step={1} className="mt-1"
                value={form.housePositionX}
                onChange={e => set("housePositionX", num(e.target.value))} />
            </div>
            <div>
              <Label>Position Y (ft from top)</Label>
              <Input type="number" min={0} step={1} className="mt-1"
                value={form.housePositionY}
                onChange={e => set("housePositionY", num(e.target.value))} />
            </div>

            <div className="col-span-2 pt-1 flex gap-2">
              <Button size="sm" className="gap-1" onClick={() => { onSave(form); setOpen(false); }}>
                <Check className="w-3 h-3" /> Save layout
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
            </div>
          </div>
        </CardContent>
      )}
    </Card>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function BedsPage() {
  const [beds, setBeds] = useState<GardenBed[]>([]);
  const [site, setSite] = useState<Omit<SiteLayout, "id"> | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    Promise.all([
      fetch("/api/beds").then(r => r.json()),
      fetch("/api/site-layout").then(r => r.json()),
    ]).then(([bedsData, siteData]) => {
      setBeds(bedsData);
      if (siteData) setSite(siteData);
    }).finally(() => setLoading(false));
  }, []);

  const addBed = async (form: typeof emptyForm) => {
    const bed = await fetch("/api/beds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    }).then(r => r.json());
    setBeds(bs => [...bs, bed]);
    setShowAdd(false);
  };

  const updateBed = async (id: number, data: Partial<GardenBed>) => {
    setBeds(bs => bs.map(b => b.id === id ? { ...b, ...data } : b));
    await fetch(`/api/beds/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  };

  const deleteBed = async (id: number) => {
    setBeds(bs => bs.filter(b => b.id !== id));
    if (selectedId === id) setSelectedId(null);
    await fetch(`/api/beds/${id}`, { method: "DELETE" });
  };

  const duplicateBed = async (id: number) => {
    const src = beds.find(b => b.id === id);
    if (!src) return;
    const { name, widthFt, lengthFt, orientation, sunlight, soilType, raised, notes, colorHex, positionX, positionY } = src;
    const payload = {
      name: `${name} (copy)`,
      widthFt, lengthFt, orientation, sunlight, soilType, raised,
      notes: notes ?? "",
      colorHex,
      // Offset the duplicate slightly so it's visibly separate
      positionX: positionX + 2,
      positionY: positionY + 2,
    };
    const newBed = await fetch("/api/beds", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    }).then(r => r.json());
    setBeds(bs => [...bs, newBed]);
    setSelectedId(newBed.id);
  };

  const saveSite = async (data: Omit<SiteLayout, "id">) => {
    setSite(data);
    await fetch("/api/site-layout", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
  };

  // Debounce position saves while dragging
  const moveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const handleMove = (id: number, x: number, y: number) => {
    setBeds(bs => bs.map(b => b.id === id ? { ...b, positionX: x, positionY: y } : b));
    if (moveTimeout.current) clearTimeout(moveTimeout.current);
    moveTimeout.current = setTimeout(() => {
      fetch(`/api/beds/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ positionX: x, positionY: y }),
      });
    }, 400);
  };

  const totalSqFt = beds.reduce((s, b) => s + b.widthFt * b.lengthFt, 0);
  const selected = beds.find(b => b.id === selectedId);

  if (loading) {
    return (
      <div className="p-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="p-8 max-w-5xl">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-lora text-3xl font-bold text-green-900">Garden Beds</h1>
          <p className="text-stone-500 mt-1">
            {beds.length} bed{beds.length !== 1 ? "s" : ""} · {totalSqFt.toFixed(0)} sq ft total
          </p>
        </div>
        <Button className="gap-2" onClick={() => { setShowAdd(true); setEditingId(null); }}>
          <Plus className="w-4 h-4" /> Add bed
        </Button>
      </div>

      {/* Blueprint */}
      <div className="mb-6">
        <Blueprint
          beds={beds}
          site={site}
          selected={selectedId}
          onSelect={setSelectedId}
          onMove={handleMove}
        />
      </div>

      {/* Site / property config */}
      <SiteLayoutPanel site={site} onSave={saveSite} />

      {/* Selected bed detail panel */}
      {selected && editingId !== selected.id && (
        <Card className="mb-6 border-amber-200 bg-amber-50">
          <CardContent className="py-4 px-5">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 rounded-sm flex-shrink-0" style={{ backgroundColor: selected.colorHex }} />
                <div>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-semibold text-green-900">{selected.name}</span>
                    <span className="text-sm text-stone-500">{selected.widthFt} × {selected.lengthFt} ft</span>
                    <span className="text-sm text-stone-500">({(selected.widthFt * selected.lengthFt).toFixed(0)} sq ft)</span>
                    {selected.raised && <Badge variant="default" className="text-xs">Raised</Badge>}
                  </div>
                  <div className="flex items-center gap-4 mt-1 flex-wrap text-sm text-stone-500">
                    <span className={cn("flex items-center gap-1", sunlightConfig[selected.sunlight]?.colour)}>
                      {(() => { const Icon = sunlightConfig[selected.sunlight]?.icon; return Icon ? <Icon className="w-3.5 h-3.5" /> : null; })()}
                      {sunlightConfig[selected.sunlight]?.label}
                    </span>
                    <span>Orientation: {selected.orientation}</span>
                    <span>Soil: {selected.soilType}</span>
                    <span className="text-stone-400">Position: ({selected.positionX}, {selected.positionY}) ft</span>
                  </div>
                  {selected.notes && <p className="text-xs text-stone-500 mt-1">{selected.notes}</p>}
                </div>
              </div>
              <div className="flex gap-2 ml-4">
                <Button size="sm" variant="outline" className="gap-1"
                  onClick={() => { setEditingId(selected.id); setShowAdd(false); }}>
                  <Pencil className="w-3 h-3" /> Edit
                </Button>
                <Button size="sm" variant="outline" className="gap-1"
                  onClick={() => duplicateBed(selected.id)}
                  title="Duplicate bed">
                  <Copy className="w-3 h-3" /> Duplicate
                </Button>
                <Button size="sm" variant="ghost" className="text-red-400 hover:text-red-600"
                  onClick={() => deleteBed(selected.id)}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit form */}
      {editingId !== null && (
        <Card className="mb-6 border-green-200 bg-green-50">
          <CardHeader><CardTitle className="text-base">Edit bed</CardTitle></CardHeader>
          <CardContent>
            <BedForm
              initial={{ ...emptyForm, ...beds.find(b => b.id === editingId) } as typeof emptyForm}
              onSave={data => { updateBed(editingId, data); setEditingId(null); }}
              onCancel={() => setEditingId(null)}
            />
          </CardContent>
        </Card>
      )}

      {/* Add form */}
      {showAdd && (
        <Card className="mb-6 border-green-200 bg-green-50">
          <CardHeader><CardTitle className="text-base">New bed</CardTitle></CardHeader>
          <CardContent>
            <BedForm
              initial={{ ...emptyForm, colorHex: BED_COLOURS[beds.length % BED_COLOURS.length] }}
              onSave={addBed}
              onCancel={() => setShowAdd(false)}
            />
          </CardContent>
        </Card>
      )}

      {/* Bed list */}
      {beds.length === 0 && !showAdd ? (
        <div className="text-center py-16 text-stone-400">
          <LayoutDashboard className="w-12 h-12 mx-auto mb-4 opacity-40" />
          <p className="text-lg">No beds defined yet</p>
          <p className="text-sm mt-1">Add your raised beds, borders, and growing spaces to build a blueprint of your garden</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {beds.map(bed => {
            const SunIcon = sunlightConfig[bed.sunlight]?.icon;
            return (
              <Card
                key={bed.id}
                className={cn(
                  "cursor-pointer hover:shadow-md transition-all",
                  selectedId === bed.id && "ring-2 ring-amber-400"
                )}
                onClick={() => setSelectedId(bed.id === selectedId ? null : bed.id)}
              >
                <CardContent className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-10 rounded-sm flex-shrink-0" style={{ backgroundColor: bed.colorHex }} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-green-900">{bed.name}</span>
                        {bed.raised && <Badge variant="default" className="text-xs">Raised</Badge>}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-stone-500 flex-wrap">
                        <span className="font-medium">{bed.widthFt}×{bed.lengthFt} ft</span>
                        <span>{(bed.widthFt * bed.lengthFt).toFixed(0)} sq ft</span>
                        <span className={cn("flex items-center gap-0.5", sunlightConfig[bed.sunlight]?.colour)}>
                          {SunIcon && <SunIcon className="w-3 h-3" />}
                          {sunlightConfig[bed.sunlight]?.label}
                        </span>
                        <span className="capitalize">{bed.orientation}</span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" className="h-7 w-7"
                        title="Edit"
                        onClick={e => { e.stopPropagation(); setEditingId(bed.id); setShowAdd(false); }}>
                        <Pencil className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7"
                        title="Duplicate"
                        onClick={e => { e.stopPropagation(); duplicateBed(bed.id); }}>
                        <Copy className="w-3 h-3" />
                      </Button>
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-red-400 hover:text-red-600"
                        title="Delete"
                        onClick={e => { e.stopPropagation(); deleteBed(bed.id); }}>
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

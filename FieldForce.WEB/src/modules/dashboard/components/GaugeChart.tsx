import { useMemo, useState, useEffect, useId } from "react";
import type { ChartConfigSettings } from "../types/DashboardConfig.types";
import { COLOR_THEMES } from "../types/DashboardConfig.types";

function hexToRGBA(hex: string, alpha: number): string {
  if (!hex || typeof hex !== "string") return `rgba(16, 185, 129, ${alpha})`;
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  if (clean.length !== 6) return `rgba(16, 185, 129, ${alpha})`;
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export interface GaugeChartProps {
  data?: any;
  options?: any;
  height?: number | string;
  onDrilldown?: (row: any) => void;
  className?: string;
}

export default function GaugeChart({
  data,
  options,
  height,
  onDrilldown,
  className = "",
}: GaugeChartProps) {
  // Extract chart configuration from options
  const cfg: Partial<ChartConfigSettings> = useMemo(() => {
    return options?.chartConfig || options?.plugins?.gaugeConfig || {};
  }, [options]);

  // Extract gauge properties with robust fallbacks matching Screenshot 2
  const min = cfg.gaugeMin ?? data?.gaugeMin ?? 0;
  const max = cfg.gaugeMax ?? data?.gaugeMax ?? 100;
  const target = cfg.gaugeTarget ?? data?.gaugeTarget ?? 75;
  const lowThreshold = cfg.gaugeLowThreshold ?? 50; // Red zone: 0 -> 50%
  const midThreshold = cfg.gaugeMidThreshold ?? 75; // Yellow zone: 50% -> 75%
  const unit = data?.gaugeUnit ?? cfg.gaugeUnit ?? "%";
  const showTarget = cfg.showGaugeTarget !== false;

  // Theme resolution for Gauge zones and indicators
  const themeKey = (cfg.colorTheme || options?.chartConfig?.colorTheme || options?.colorTheme || data?.colorTheme || "default").toLowerCase();

  const themeColors = useMemo(() => {
    const palette = COLOR_THEMES[themeKey] || COLOR_THEMES.default || [
      "#10B981",
      "#8B5CF6",
      "#F59E0B",
      "#EF4444",
      "#3B82F6",
    ];

    return {
      red: palette[0] || "#10B981",      // Zone 1: Dot 1 of selected Theme Palette
      yellow: palette[1] || "#8B5CF6",   // Zone 2: Dot 2 of selected Theme Palette
      green: palette[2] || "#F59E0B",    // Zone 3: Dot 3 of selected Theme Palette
      target: palette[3] || "#EF4444",   // Target Indicator: Dot 4 of selected Theme Palette
      needle: palette[4] || "#0F172A",   // Needle Pointer: Dot 5 of selected Theme Palette
    };
  }, [themeKey]);

  // Priority: 1. Direct from SP -> 2. Color Palette / Theme selected
  const redColor = data?.gaugeRedColor || themeColors.red;
  const yellowColor = data?.gaugeYellowColor || themeColors.yellow;
  const greenColor = data?.gaugeGreenColor || themeColors.green;
  const needleColor = data?.gaugeNeedleColor || themeColors.needle;
  const targetColor = data?.gaugeTargetColor || themeColors.target;

  // Determine current value
  const rawValue = useMemo(() => {
    if (cfg.gaugeValue !== undefined && cfg.gaugeValue !== null && !isNaN(Number(cfg.gaugeValue))) {
      return Number(cfg.gaugeValue);
    }
    if (data?.gaugeValue !== undefined && data?.gaugeValue !== null && !isNaN(Number(data.gaugeValue))) {
      return Number(data.gaugeValue);
    }
    const dataset = data?.datasets?.[0];
    if (dataset?.data && dataset.data.length > 0) {
      const v = Number(dataset.data[0]);
      if (!isNaN(v)) return v;
    }
    if (data?.originalData && data.originalData.length > 0) {
      const v = Number(data.originalData[0]);
      if (!isNaN(v)) return v;
    }
    return 71; // Default to 71% to perfectly match Screenshot 2
  }, [cfg.gaugeValue, data]);

  // Smooth needle animation on mount or value change
  const animationEnabled = cfg.animationEnabled !== false;
  const animationSpeed = cfg.animationSpeed ?? 800;
  const [animatedValue, setAnimatedValue] = useState<number>(() => (animationEnabled ? min : rawValue));

  useEffect(() => {
    if (!animationEnabled) {
      setAnimatedValue(rawValue);
      return;
    }

    let startTimestamp: number | null = null;
    const startVal = animatedValue;
    const diff = rawValue - startVal;

    let animFrameId: number;
    const step = (timestamp: number) => {
      if (!startTimestamp) startTimestamp = timestamp;
      const progress = Math.min((timestamp - startTimestamp) / animationSpeed, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setAnimatedValue(startVal + diff * eased);

      if (progress < 1) {
        animFrameId = requestAnimationFrame(step);
      }
    };

    animFrameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animFrameId);
  }, [rawValue, animationEnabled, animationSpeed]);

  // Clamp values within range
  const clampedValue = Math.min(Math.max(animatedValue, min), max);
  const valuePct = (clampedValue - min) / Math.max(max - min, 1);
  const targetPct = (Math.min(Math.max(target, min), max) - min) / Math.max(max - min, 1);

  // SVG Geometry Constants
  const cx = 180;
  const cy = 145;
  const outerR = 100;
  const innerR = 68;
  const tickLength = 10;

  // Helper to convert percentage (0..1) to angle in radians & degrees
  // 0% is at 180 deg (left), 100% is at 0 deg (right)
  const pctToDeg = (pct: number) => 180 - pct * 180;
  const degToRad = (deg: number) => (deg * Math.PI) / 180;

  const pctToPoint = (pct: number, r: number) => {
    const rad = degToRad(pctToDeg(pct));
    return {
      x: cx + r * Math.cos(rad),
      y: cy - r * Math.sin(rad),
    };
  };

  // Helper to create arc path between two percentages (0..1)
  const makeArcPath = (startPct: number, endPct: number) => {
    const pStartOuter = pctToPoint(startPct, outerR);
    const pEndOuter = pctToPoint(endPct, outerR);
    const pStartInner = pctToPoint(startPct, innerR);
    const pEndInner = pctToPoint(endPct, innerR);

    // Arc command: from pStartOuter to pEndOuter (clockwise = sweep-flag 1)
    return [
      `M ${pStartOuter.x} ${pStartOuter.y}`,
      `A ${outerR} ${outerR} 0 0 1 ${pEndOuter.x} ${pEndOuter.y}`,
      `L ${pEndInner.x} ${pEndInner.y}`,
      `A ${innerR} ${innerR} 0 0 0 ${pStartInner.x} ${pStartInner.y}`,
      "Z",
    ].join(" ");
  };

  // Threshold percentages
  const lowPct = (lowThreshold - min) / Math.max(max - min, 1);
  const midPct = (midThreshold - min) / Math.max(max - min, 1);

  // Three segment arcs
  const redPath = makeArcPath(0, lowPct);
  const yellowPath = makeArcPath(lowPct, midPct);
  const greenPath = makeArcPath(midPct, 1);

  // Ticks definition (0%, 25%, 50%, 75%, 100%)
  const ticks = [
    { pct: 0, label: `${min}${unit}` },
    { pct: 0.25, label: `${Math.round(min + (max - min) * 0.25)}${unit}` },
    { pct: 0.5, label: `${Math.round(min + (max - min) * 0.5)}${unit}` },
    { pct: 0.75, label: `${Math.round(min + (max - min) * 0.75)}${unit}` },
    { pct: 1, label: `${max}${unit}` },
  ];

  // Needle calculation
  const needleAngleDeg = pctToDeg(valuePct);
  const needleRad = degToRad(needleAngleDeg);
  const needleLength = 76;
  const needleBaseWidth = 5;
  const needleTailLength = 8;

  const tipX = cx + needleLength * Math.cos(needleRad);
  const tipY = cy - needleLength * Math.sin(needleRad);

  const baseLeftX = cx + needleBaseWidth * Math.cos(needleRad + Math.PI / 2);
  const baseLeftY = cy - needleBaseWidth * Math.sin(needleRad + Math.PI / 2);

  const baseRightX = cx + needleBaseWidth * Math.cos(needleRad - Math.PI / 2);
  const baseRightY = cy - needleBaseWidth * Math.sin(needleRad - Math.PI / 2);

  const tailX = cx - needleTailLength * Math.cos(needleRad);
  const tailY = cy + needleTailLength * Math.sin(needleRad);

  const needlePath = `M ${tailX} ${tailY} L ${baseLeftX} ${baseLeftY} L ${tipX} ${tipY} L ${baseRightX} ${baseRightY} Z`;

  // Target indicator coordinates
  const targetRad = degToRad(pctToDeg(targetPct));
  const targetLineStart = {
    x: cx + outerR * Math.cos(targetRad),
    y: cy - outerR * Math.sin(targetRad),
  };
  const targetLineEnd = {
    x: cx + (outerR + 18) * Math.cos(targetRad),
    y: cy - (outerR + 18) * Math.sin(targetRad),
  };

  // Arrowhead at target line end
  const arrowAngle = targetRad;
  const arrowHeadLen = 9;
  const arrowWidth = 5;
  const arrowTipX = targetLineEnd.x;
  const arrowTipY = targetLineEnd.y;
  const arrowBase1X = arrowTipX - arrowHeadLen * Math.cos(arrowAngle) + arrowWidth * Math.cos(arrowAngle + Math.PI / 2);
  const arrowBase1Y = arrowTipY + arrowHeadLen * Math.sin(arrowAngle) - arrowWidth * Math.sin(arrowAngle + Math.PI / 2);
  const arrowBase2X = arrowTipX - arrowHeadLen * Math.cos(arrowAngle) + arrowWidth * Math.cos(arrowAngle - Math.PI / 2);
  const arrowBase2Y = arrowTipY + arrowHeadLen * Math.sin(arrowAngle) - arrowWidth * Math.sin(arrowAngle - Math.PI / 2);
  const arrowPath = `M ${arrowTipX} ${arrowTipY} L ${arrowBase1X} ${arrowBase1Y} L ${arrowBase2X} ${arrowBase2Y} Z`;

  // Target text position
  const targetTextX = targetLineEnd.x + 8;
  const targetTextY = targetLineEnd.y - 2;

  const reactId = useId();
  const gaugeId = reactId.replace(/[^a-zA-Z0-9_-]/g, "_");

  return (
    <div
      className={`w-full h-full flex flex-col items-center justify-center select-none relative ${className}`}
      style={{ minHeight: height ? `${height}px` : "200px" }}
      onClick={() => onDrilldown && onDrilldown({ value: rawValue, target, unit })}
    >
      <svg
        viewBox="0 0 360 190"
        className="w-full h-full max-h-[250px] overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          {/* Subtle drop shadow for the needle */}
          <filter id={`needle-shadow-${gaugeId}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="1" dy="2" stdDeviation="1.5" floodOpacity="0.25" />
          </filter>

          {/* Gauge arc soft shadow */}
          <filter id={`gauge-arc-shadow-${gaugeId}`} x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodOpacity="0.14" />
          </filter>

          {/* Shading Linear Gradient for Zone 1 */}
          <linearGradient id={`gauge-zone-1-${gaugeId}`} x1="0%" y1="100%" x2="80%" y2="0%">
            <stop offset="0%" stopColor={hexToRGBA(redColor, 0.72)} />
            <stop offset="50%" stopColor={redColor} />
            <stop offset="100%" stopColor={hexToRGBA(redColor, 0.95)} />
          </linearGradient>

          {/* Shading Linear Gradient for Zone 2 */}
          <linearGradient id={`gauge-zone-2-${gaugeId}`} x1="20%" y1="0%" x2="100%" y2="70%">
            <stop offset="0%" stopColor={hexToRGBA(yellowColor, 0.82)} />
            <stop offset="50%" stopColor={yellowColor} />
            <stop offset="100%" stopColor={hexToRGBA(yellowColor, 0.95)} />
          </linearGradient>

          {/* Shading Linear Gradient for Zone 3 */}
          <linearGradient id={`gauge-zone-3-${gaugeId}`} x1="40%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={hexToRGBA(greenColor, 0.82)} />
            <stop offset="50%" stopColor={greenColor} />
            <stop offset="100%" stopColor={hexToRGBA(greenColor, 0.95)} />
          </linearGradient>

          {/* 3D Arc Curvature & Depth Shading Overlay */}
          <linearGradient id={`gauge-depth-shading-${gaugeId}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.32" />
            <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.05" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.05" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.25" />
          </linearGradient>
        </defs>

        {/* ── 1. Color Arc Bands with Shading ── */}
        <g className="gauge-bands cursor-pointer" filter={`url(#gauge-arc-shadow-${gaugeId})`}>
          {/* Base gradient zone bands */}
          <path d={redPath} fill={`url(#gauge-zone-1-${gaugeId})`} />
          <path d={yellowPath} fill={`url(#gauge-zone-2-${gaugeId})`} />
          <path d={greenPath} fill={`url(#gauge-zone-3-${gaugeId})`} />

          {/* 3D Curvature & depth shading layer over the bands */}
          <path d={redPath} fill={`url(#gauge-depth-shading-${gaugeId})`} pointerEvents="none" />
          <path d={yellowPath} fill={`url(#gauge-depth-shading-${gaugeId})`} pointerEvents="none" />
          <path d={greenPath} fill={`url(#gauge-depth-shading-${gaugeId})`} pointerEvents="none" />
        </g>

        {/* ── 2. Tick Marks ── */}
        <g className="gauge-ticks">
          {/* 0% Tick (Horizontal at bottom left) */}
          <line
            x1={cx - outerR - 6}
            y1={cy}
            x2={cx - outerR}
            y2={cy}
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* 25% Tick (Radial tick at 135°) */}
          {(() => {
            const p1 = pctToPoint(0.25, outerR);
            const p2 = pctToPoint(0.25, outerR - tickLength);
            return (
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#1E293B"
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })()}

          {/* 50% Tick (Vertical tick at 90°) */}
          <line
            x1={cx}
            y1={cy - outerR}
            x2={cx}
            y2={cy - outerR + tickLength}
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* 75% Tick (Radial tick at 45°) */}
          {(() => {
            const p1 = pctToPoint(0.75, outerR);
            const p2 = pctToPoint(0.75, outerR - tickLength);
            return (
              <line
                x1={p1.x}
                y1={p1.y}
                x2={p2.x}
                y2={p2.y}
                stroke="#1E293B"
                strokeWidth="2"
                strokeLinecap="round"
              />
            );
          })()}

          {/* 100% Tick (Horizontal at bottom right) */}
          <line
            x1={cx + outerR}
            y1={cy}
            x2={cx + outerR + 6}
            y2={cy}
            stroke="#1E293B"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* ── 3. Percentage Labels Around the Arc ── */}
        <g className="gauge-labels font-sans text-slate-700 select-none">
          {/* 0% */}
          <text
            x={cx - outerR - 12}
            y={cy + 4}
            textAnchor="end"
            fontSize="12.5"
            fontWeight="500"
            fill="#334155"
          >
            {ticks[0].label}
          </text>

          {/* 25% */}
          {(() => {
            const p = pctToPoint(0.25, outerR + 15);
            return (
              <text
                x={p.x}
                y={p.y}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="500"
                fill="#334155"
              >
                {ticks[1].label}
              </text>
            );
          })()}

          {/* 50% */}
          <text
            x={cx}
            y={cy - outerR - 10}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="500"
            fill="#334155"
          >
            {ticks[2].label}
          </text>

          {/* 75% */}
          {(() => {
            const p = pctToPoint(0.75, outerR + 15);
            return (
              <text
                x={p.x - 4}
                y={p.y - 3}
                textAnchor="middle"
                fontSize="12.5"
                fontWeight="500"
                fill="#334155"
              >
                {ticks[3].label}
              </text>
            );
          })()}

          {/* 100% */}
          <text
            x={cx + outerR + 12}
            y={cy + 4}
            textAnchor="start"
            fontSize="12.5"
            fontWeight="500"
            fill="#334155"
          >
            {ticks[4].label}
          </text>
        </g>

        {/* ── 4. Target Indicator (Orange pointer line + triangle + "Target" text) ── */}
        {showTarget && (
          <g className="gauge-target">
            {/* Target line */}
            <line
              x1={targetLineStart.x}
              y1={targetLineStart.y}
              x2={targetLineEnd.x}
              y2={targetLineEnd.y}
              stroke={targetColor}
              strokeWidth="2.5"
              strokeLinecap="round"
            />

            {/* Target triangle pointer */}
            <path d={arrowPath} fill={targetColor} />

            {/* "Target" Text */}
            <text
              x={targetTextX}
              y={targetTextY}
              textAnchor="start"
              fontSize="12"
              fontWeight="600"
              fill={targetColor}
              className="font-sans"
            >
              Target
            </text>
          </g>
        )}

        {/* ── 5. Needle (Black tapered pointer) ── */}
        <g className="gauge-needle" filter={`url(#needle-shadow-${gaugeId})`}>
          <path d={needlePath} fill={needleColor} />
        </g>

        {/* ── 6. Center Hub / Pivot (Black circle with white/gray center) ── */}
        <g className="gauge-pivot">
          <circle cx={cx} cy={cy} r="8.5" fill={needleColor} />
          <circle cx={cx} cy={cy} r="3" fill="#FFFFFF" />
        </g>

        {/* ── 7. Value Text Below Pivot (Bold black "71%") ── */}
        <text
          x={cx}
          y={cy + 22}
          textAnchor="middle"
          fontSize="17"
          fontWeight="700"
          fill="#0F172A"
          className="font-sans tracking-tight"
        >
          {Math.round(clampedValue)}
          {unit}
        </text>
      </svg>
    </div>
  );
}

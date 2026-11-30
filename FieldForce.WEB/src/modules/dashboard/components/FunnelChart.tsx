import { useState, useMemo } from "react";
import type { ChartConfigSettings } from "../types/DashboardConfig.types";
import { COLOR_THEMES } from "../types/DashboardConfig.types";

export interface FunnelStageData {
    label: string;
    value: number;
    color?: string;
    rawRow?: any;
}

interface FunnelChartProps {
    data: any;
    options?: any;
    height?: number | string;
    onDrilldown?: (row: any) => void;
}

// Exact colors matching Screenshot 1 (Classic Sales Funnel)
const DEFAULT_FUNNEL_COLORS = [
    "#3C6CD8",
    "#4895EF",
    "#F77F00",
    "#FCBF49",
    "#90BE6D",
    "#43AA8B",
    "#F94144",
    "#7209B7",
];

export default function FunnelChart({ data, options, height, onDrilldown }: FunnelChartProps) {
    const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

    // Extract ChartConfig settings
    const cfg: Partial<ChartConfigSettings> = useMemo(() => {
        return options?.chartConfig || options?.plugins?.funnelConfig || {};
    }, [options]);

    // Active theme palette resolution
    const themeKey = (cfg.colorTheme || "default").toLowerCase();
    const isCustomTheme = themeKey !== "default" && Boolean(COLOR_THEMES[themeKey]);
    const themePalette = isCustomTheme ? COLOR_THEMES[themeKey] : DEFAULT_FUNNEL_COLORS;

    const stages = useMemo(() => {
        if (!data) return [];

        const labels: string[] = data.labels || data.originalLabels || [];
        const dataset = data.datasets?.[0];
        const values: number[] = dataset?.data || data.originalData || [];
        const rows: any[] = data.rows || [];
        const categoryColors: string[] = data.categoryColors || [];

        const count = Math.max(labels.length, values.length, rows.length);
        if (count === 0) return [];

        const rawStages: {
            label: string;
            value: number;
            color: string;
            rawRow?: any;
        }[] = [];

        for (let i = 0; i < count; i++) {
            const row = rows[i] || {};
            const label =
                labels[i] ||
                row.StageName ||
                row.stageName ||
                row.Stage ||
                row.stage ||
                row.CategoryName ||
                row.categoryName ||
                row.Name ||
                row.name ||
                row.Label ||
                row.label ||
                `Stage ${i + 1}`;

            let val = 0;
            if (values[i] !== undefined && !isNaN(Number(values[i]))) {
                val = Number(values[i]);
            } else if (row.Value !== undefined && !isNaN(Number(row.Value))) {
                val = Number(row.Value);
            } else if (row.value !== undefined && !isNaN(Number(row.value))) {
                val = Number(row.value);
            } else if (row.StageCount !== undefined && !isNaN(Number(row.StageCount))) {
                val = Number(row.StageCount);
            } else if (row.stageCount !== undefined && !isNaN(Number(row.stageCount))) {
                val = Number(row.stageCount);
            } else if (row.Count !== undefined && !isNaN(Number(row.Count))) {
                val = Number(row.Count);
            } else if (row.count !== undefined && !isNaN(Number(row.count))) {
                val = Number(row.count);
            }

            // Determine stage color (User selected theme overrides unless default theme is selected)
            let color = "";
            if (isCustomTheme) {
                color = themePalette[i % themePalette.length];
            } else {
                color =
                    row.Color ||
                    row.color ||
                    row.CellColor ||
                    row.cellColor ||
                    row.PrimaryColor ||
                    row.primaryColor ||
                    categoryColors[i] ||
                    themePalette[i % themePalette.length];
            }

            rawStages.push({
                label: String(label).trim(),
                value: val,
                color,
                rawRow: row,
            });
        }

        const firstVal = rawStages[0]?.value || 0;
        const totalVal = rawStages.reduce((acc, s) => acc + s.value, 0);

        return rawStages.map((s, idx) => {
            const prevVal = idx > 0 ? rawStages[idx - 1].value : s.value;
            const pctOfFirst = firstVal > 0 ? (s.value / firstVal) * 100 : 0;
            const pctOfTotal = totalVal > 0 ? (s.value / totalVal) * 100 : 0;
            const convFromPrev = idx === 0 ? 100 : prevVal > 0 ? (s.value / prevVal) * 100 : 0;
            const dropoffCount = idx > 0 ? Math.max(0, prevVal - s.value) : 0;

            return {
                ...s,
                index: idx,
                pctOfFirst,
                pctOfTotal,
                convFromPrev,
                dropoffCount,
            };
        });
    }, [data, isCustomTheme, themePalette]);

    const handleStageClick = (stage: any) => {
        if (onDrilldown && stage.rawRow) {
            onDrilldown(stage.rawRow);
        } else if (options?.onClick && typeof options.onClick === "function") {
            options.onClick({ chart: { data } }, [{ index: stage.index }]);
        }
    };

    if (stages.length === 0) {
        return (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-slate-400 gap-2">
                <svg className="w-10 h-10 stroke-slate-300" viewBox="0 0 24 24" fill="none" strokeWidth="1.5">
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                </svg>
                <span className="text-xs font-medium">No funnel stages available</span>
            </div>
        );
    }

    // Settings-driven dimensions and options
    const showTitle = cfg.showTitle !== undefined ? cfg.showTitle : (options?.plugins?.title?.display !== false);
    const chartTitle = (cfg.showTitle ? cfg.customTitle : null) || options?.plugins?.title?.text || options?.customTitle || data?.title || "Sales Funnel";
    const showSubtitle = !!(cfg.showSubtitle && cfg.customSubtitle);
    const chartSubtitle = cfg.customSubtitle || "";
    const titlePosition = cfg.titlePosition || "top";

    // Appearance settings
    const borderWidth = cfg.borderWidth !== undefined ? Number(cfg.borderWidth) : 1.5;
    // Map gap width (0-100%) or sliceSpacing (0-30px) to SVG gap (0 - 10px)
    const gap = cfg.sliceSpacing !== undefined && cfg.sliceSpacing > 0
        ? Number(cfg.sliceSpacing)
        : (cfg.barGapWidth !== undefined ? Math.max(0, Math.min(10, Number(cfg.barGapWidth) * 0.08)) : 3.5);

    // Data labels settings
    const showDataLabels = cfg.showDataLabels !== false;
    const showValues = showDataLabels && (cfg.showValues !== false);
    const showStageLabels = showDataLabels && (cfg.showLabels !== false);
    const labelFormat = cfg.labelFormat || "value"; // "value" | "percentage" | "both"

    // Legend settings
    const showLegend = cfg.showLegend === true;
    const legendPosition = cfg.legendPosition || "bottom"; // "top" | "bottom" | "left" | "right"
    const legendAlign = cfg.legendAlign || "center"; // "start" | "center" | "end"

    // Tooltip settings
    const enableTooltips = cfg.enableTooltips !== false && options?.plugins?.tooltip?.enabled !== false;

    // Geometry calculation for exact inverted triangle funnel
    const N = stages.length;
    const svgWidth = 520;
    const svgHeight = 270;
    const hasHeader = showTitle && !!chartTitle;

    const funnelTopY = hasHeader ? (showSubtitle ? 46 : 38) : 16;
    const funnelBottomY = 260;
    const availableHeight = funnelBottomY - funnelTopY;
    const sliceHeight = (availableHeight - (N - 1) * gap) / N;

    // Funnel X boundaries
    const taperOverlap = cfg.overlap !== undefined ? Number(cfg.overlap) : 25;
    const baseTopWidth = 310 * (1 + (taperOverlap - 25) * 0.005);
    const funnelLeftMax = Math.max(120, 340 - baseTopWidth / 2);
    const funnelRightMax = Math.min(505, 340 + baseTopWidth / 2);
    const funnelWidthTop = funnelRightMax - funnelLeftMax;
    const funnelCenterX = (funnelLeftMax + funnelRightMax) / 2;

    const renderLegend = () => {
        if (!showLegend) return null;
        const isHorizontal = legendPosition === "top" || legendPosition === "bottom";

        return (
            <div
                className={`flex ${isHorizontal ? "flex-row flex-wrap items-center gap-x-4 gap-y-1.5 py-1.5" : "flex-col justify-center gap-2 p-2"} text-[11px] font-medium text-slate-600 ${legendAlign === "start"
                        ? "justify-start"
                        : legendAlign === "end"
                            ? "justify-end"
                            : "justify-center"
                    }`}
                style={{ fontSize: cfg.legendFontSize ? `${cfg.legendFontSize}px` : undefined }}
            >
                {stages.map((stg, sIdx) => {
                    const isHovered = hoveredIdx === sIdx;
                    return (
                        <div
                            key={sIdx}
                            className={`flex items-center gap-1.5 cursor-pointer transition-all duration-150 px-1 py-0.5 rounded ${isHovered ? "bg-slate-100 font-bold text-slate-900" : "hover:text-slate-900"
                                }`}
                            onMouseEnter={() => setHoveredIdx(sIdx)}
                            onMouseLeave={() => setHoveredIdx(null)}
                            onClick={() => handleStageClick(stg)}
                        >
                            <span
                                className="w-2.5 h-2.5 rounded-full shrink-0 shadow-2xs"
                                style={{ backgroundColor: stg.color }}
                            />
                            <span className="truncate max-w-[120px]">{stg.label}</span>
                            {cfg.legendShowValues && (
                                <span className="text-slate-400 font-normal">
                                    ({stg.value.toLocaleString()})
                                </span>
                            )}
                            {cfg.legendShowPercents && (
                                <span className="text-slate-400 font-normal">
                                    {Math.round(stg.pctOfTotal)}%
                                </span>
                            )}
                        </div>
                    );
                })}
            </div>
        );
    };

    const isLegendLeftOrRight = showLegend && (legendPosition === "left" || legendPosition === "right");
    const isLegendTop = showLegend && legendPosition === "top";
    const isLegendBottom = showLegend && legendPosition === "bottom";

    return (
        <div
            className={`w-full h-full flex ${isLegendLeftOrRight ? "flex-row items-center" : "flex-col justify-center"} relative select-none`}
            style={{ minHeight: height ? `${height}px` : "240px", maxHeight: height ? `${height}px` : undefined }}
        >
            {isLegendLeftOrRight && legendPosition === "left" && renderLegend()}
            {isLegendTop && renderLegend()}

            <div className="flex-1 w-full h-full relative flex items-center justify-center min-h-0">
                <svg
                    viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                    className="w-full h-full max-h-full overflow-visible"
                    preserveAspectRatio="xMidYMid meet"
                >
                    {/* Optional Funnel Header Title */}
                    {showTitle && !!chartTitle && titlePosition === "top" && (
                        <g>
                            <text
                                x={funnelCenterX}
                                y={18}
                                textAnchor="middle"
                                className="text-[13px] font-bold fill-slate-800 tracking-tight"
                                style={{ fontFamily: "inherit" }}
                            >
                                {chartTitle}
                            </text>
                            {showSubtitle && (
                                <text
                                    x={funnelCenterX}
                                    y={32}
                                    textAnchor="middle"
                                    className="text-[10px] font-medium fill-slate-500"
                                    style={{ fontFamily: "inherit" }}
                                >
                                    {chartSubtitle}
                                </text>
                            )}
                        </g>
                    )}

                    {/* Funnel Slices (Inverted Triangle) */}
                    {stages.map((stage, i) => {
                        const y1 = funnelTopY + i * (sliceHeight + gap);
                        const y2 = y1 + sliceHeight;
                        const yMid = (y1 + y2) / 2;

                        // Interpolate widths at y1 and y2
                        const relY1 = (y1 - funnelTopY) / availableHeight;
                        const relY2 = (y2 - funnelTopY) / availableHeight;

                        const w1 = funnelWidthTop * (1 - relY1);
                        const xL1 = funnelCenterX - w1 / 2;
                        const xR1 = funnelCenterX + w1 / 2;

                        const isLast = i === N - 1;
                        let pathD = "";

                        if (!isLast) {
                            const w2 = funnelWidthTop * (1 - relY2);
                            const xL2 = funnelCenterX - w2 / 2;
                            const xR2 = funnelCenterX + w2 / 2;
                            pathD = `M ${xL1} ${y1} L ${xR1} ${y1} L ${xR2} ${y2} L ${xL2} ${y2} Z`;
                        } else {
                            // Bottom slice tapers down to an apex tip
                            pathD = `M ${xL1} ${y1} L ${xR1} ${y1} L ${funnelCenterX} ${y2} Z`;
                        }

                        const isHovered = hoveredIdx === i;

                        // Inside Value text resolution
                        let insideText = stage.value.toLocaleString();
                        if (labelFormat === "percentage") {
                            insideText = `${Math.round(stage.pctOfTotal)}%`;
                        } else if (labelFormat === "both") {
                            insideText = `${stage.value.toLocaleString()} (${Math.round(stage.pctOfTotal)}%)`;
                        }

                        return (
                            <g
                                key={i}
                                className="cursor-pointer transition-all duration-150"
                                onClick={() => handleStageClick(stage)}
                                onMouseEnter={() => setHoveredIdx(i)}
                                onMouseLeave={() => setHoveredIdx(null)}
                            >
                                {/* Left Side Label (aligned with slice center) */}
                                {showStageLabels && (
                                    <text
                                        x={funnelLeftMax - 18}
                                        y={yMid}
                                        textAnchor="end"
                                        dominantBaseline="central"
                                        className={`text-[12px] font-medium transition-colors duration-150 ${isHovered ? "fill-primary font-bold" : "fill-slate-600"
                                            }`}
                                        style={{ fontFamily: "inherit" }}
                                    >
                                        {stage.label}
                                    </text>
                                )}

                                {/* Funnel Polygon Slice */}
                                <path
                                    d={pathD}
                                    fill={stage.color}
                                    stroke={borderWidth > 0 ? "#FFFFFF" : "none"}
                                    strokeWidth={borderWidth}
                                    className={`transition-all duration-200 ${isHovered ? "brightness-110 filter drop-shadow-md" : "hover:brightness-105"
                                        }`}
                                />

                                {/* Inside Slice Value (White, Bold, Centered) */}
                                {showValues && (
                                    <text
                                        x={funnelCenterX}
                                        y={isLast ? y1 + sliceHeight * 0.42 : yMid}
                                        textAnchor="middle"
                                        dominantBaseline="central"
                                        fill="#FFFFFF"
                                        className="text-[13px] font-bold tracking-tight pointer-events-none drop-shadow-2xs"
                                        style={{ fontFamily: "inherit" }}
                                    >
                                        {insideText}
                                    </text>
                                )}
                            </g>
                        );
                    })}

                    {/* Bottom Title if position is bottom */}
                    {showTitle && !!chartTitle && titlePosition === "bottom" && (
                        <text
                            x={funnelCenterX}
                            y={svgHeight - 4}
                            textAnchor="middle"
                            className="text-[13px] font-bold fill-slate-800 tracking-tight"
                            style={{ fontFamily: "inherit" }}
                        >
                            {chartTitle}
                        </text>
                    )}
                </svg>

                {/* Floating Tooltip on Hover */}
                {enableTooltips && hoveredIdx !== null && stages[hoveredIdx] && (
                    <div
                        className="absolute z-50 pointer-events-none bg-slate-900/95 text-white text-[11px] py-1.5 px-3 rounded-lg shadow-xl border border-slate-700/60 animate-in fade-in duration-100"
                        style={{
                            top: "12px",
                            right: "16px",
                        }}
                    >
                        <div className="font-bold text-white mb-0.5 flex items-center gap-1.5">
                            <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: stages[hoveredIdx].color }}
                            />
                            <span>{stages[hoveredIdx].label}</span>
                        </div>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-[10px] text-slate-300">
                            <span>Count: <strong className="text-white">{stages[hoveredIdx].value.toLocaleString()}</strong></span>
                            <span>Share: <strong className="text-emerald-400">{stages[hoveredIdx].pctOfTotal.toFixed(1)}%</strong></span>
                            {hoveredIdx > 0 && (
                                <>
                                    <span>Conversion: <strong className="text-cyan-400">{stages[hoveredIdx].convFromPrev.toFixed(1)}%</strong></span>
                                    <span>Drop-off: <strong className="text-rose-400">{stages[hoveredIdx].dropoffCount.toLocaleString()}</strong></span>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {isLegendLeftOrRight && legendPosition === "right" && renderLegend()}
            {isLegendBottom && renderLegend()}
        </div>
    );
}

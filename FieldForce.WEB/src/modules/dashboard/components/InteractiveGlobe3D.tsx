import React, { useRef, useEffect, useState, useCallback, useMemo } from "react";
import { geoOrthographic, geoPath, geoGraticule10, geoContains } from "d3-geo";
import worldGeoData from "../../../assets/geo/world_countries_lowres.json";
import { resolveIsoCountryCode, getRowCustomTooltip, COUNTRY_COORDINATES, getCountryFocusCoords } from "./WorldMapWidget";

interface InteractiveGlobe3DProps {
    height?: number;
    rows: any[];
    isDark?: boolean;
    onCountryClick?: (country: any) => void;
    focusedCountry?: string;
    className?: string;
    showTooltips?: boolean;
}

// Distinct country palette for harmonious globe visuals
const GLOBE_COLOR_PALETTE = [
    "#3b82f6", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899",
    "#06b6d4", "#f97316", "#14b8a6", "#a855f7", "#84cc16",
    "#e11d48", "#0ea5e9", "#6366f1", "#d946ef", "#22c55e",
    "#f43f5e", "#eab308", "#0284c7", "#16a34a", "#9333ea"
];

const getGlobeCountryColor = (name: string, iso: string): string => {
    const cleanIso = (iso || "").toUpperCase();
    const cleanName = (name || "").toUpperCase();
    if (cleanIso === "IN" || cleanName.includes("INDIA")) return "#6366f1"; // Indigo
    if (cleanIso === "US" || cleanName.includes("UNITED STATES")) return "#f59e0b"; // Amber
    if (cleanIso === "CN" || cleanName.includes("CHINA")) return "#ec4899"; // Rose Pink
    if (cleanIso === "AU" || cleanName.includes("AUSTRALIA")) return "#f97316"; // Warm Orange
    if (cleanIso === "GB" || cleanName.includes("UNITED KINGDOM")) return "#3b82f6"; // Blue
    if (cleanIso === "DE" || cleanName.includes("GERMANY")) return "#10b981"; // Emerald
    if (cleanIso === "FR" || cleanName.includes("FRANCE")) return "#8b5cf6"; // Purple
    if (cleanIso === "CA" || cleanName.includes("CANADA")) return "#f59e0b"; // Amber
    if (cleanIso === "RU" || cleanName.includes("RUSSIA")) return "#06b6d4"; // Cyan
    if (cleanIso === "BR" || cleanName.includes("BRAZIL")) return "#10b981"; // Green
    if (cleanIso === "JP" || cleanName.includes("JAPAN")) return "#f43f5e"; // Coral
    if (cleanIso === "ZA" || cleanName.includes("SOUTH AFRICA")) return "#14b8a6"; // Teal

    const stripped = (cleanName || cleanIso).replace(/[^A-Z]/g, "");
    let hash = 0;
    for (let i = 0; i < stripped.length; i++) {
        hash = (hash * 31 + stripped.charCodeAt(i)) & 0xffffffff;
    }
    return GLOBE_COLOR_PALETTE[Math.abs(hash) % GLOBE_COLOR_PALETTE.length];
};

export default function InteractiveGlobe3D({
    height = 360,
    rows = [],
    isDark = false,
    onCountryClick,
    focusedCountry,
    className = "",
    showTooltips = true,
}: InteractiveGlobe3DProps) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const containerRef = useRef<HTMLDivElement | null>(null);

    // Spherical rotation: [longitude, latitude, roll]
    const [rotation, setRotation] = useState<[number, number, number]>([-78, -20, 0]); // Initially centered on Asia / India
    const [scaleMultiplier, setScaleMultiplier] = useState(1);
    const [hoveredCountry, setHoveredCountry] = useState<any>(null);
    const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number } | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isAutoRotate, setIsAutoRotate] = useState(true);

    // Focus rotation when focusedCountry changes from parent dropdown
    useEffect(() => {
        if (!focusedCountry) {
            setRotation([-78, -20, 0]);
            setIsAutoRotate(true);
            return;
        }

        const iso = resolveIsoCountryCode("", focusedCountry);
        const clean = focusedCountry.toUpperCase().replace(/[^A-Z]/g, "");
        let coords: [number, number] | null = null;

        if (iso === "IN" || clean === "INDIA") coords = [22.3511, 78.6677];
        else if (iso === "AU" || clean === "AUSTRALIA") coords = [-25.2744, 133.7751];
        else if (iso === "US" || clean === "USA" || clean === "UNITEDSTATES") coords = [37.0902, -95.7129];
        else if (iso === "GB" || clean === "UNITEDKINGDOM" || clean === "UK") coords = [55.3781, -3.436];
        else if (iso && COUNTRY_COORDINATES[iso]) coords = COUNTRY_COORDINATES[iso];
        else coords = getCountryFocusCoords(focusedCountry, iso);

        if (coords) {
            // [lon, lat] projection rotation in d3-geo: [-longitude, -latitude, 0]
            setRotation([-coords[1], -coords[0], 0]);
            setIsAutoRotate(false);
        }
    }, [focusedCountry]);

    const dragStartRef = useRef<{ x: number; y: number; rot: [number, number, number] } | null>(null);
    const animFrameRef = useRef<number | null>(null);

    // Map rows by ISO, short code, and clean name (with priority to real country names & higher counts)
    const countryMap = useMemo(() => {
        const map = new Map<string, any>();
        const setMapEntry = (key: string, r: any) => {
            if (!key) return;
            const existing = map.get(key);
            if (!existing) {
                map.set(key, r);
                return;
            }
            const existingCount = existing.StateCount ?? existing.stateCount ?? existing.CityCount ?? existing.OrderCount ?? 0;
            const newCount = r.StateCount ?? r.stateCount ?? r.CityCount ?? r.OrderCount ?? 0;
            const rClean = (r.CountryName || r.countryName || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
            const existingClean = (existing.CountryName || existing.countryName || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

            // Strict canonical India protection:
            if (key === "IN" || key === "IND" || key === "INDIA") {
                if (existingClean === "INDIA" && rClean !== "INDIA") return;
                if (rClean === "INDIA" && existingClean !== "INDIA") {
                    map.set(key, r);
                    return;
                }
            }

            // Strict canonical USA protection:
            if (key === "US" || key === "USA" || key === "UNITEDSTATES") {
                if ((existingClean === "USA" || existingClean === "UNITEDSTATES") && rClean !== "USA" && rClean !== "UNITEDSTATES") return;
                if ((rClean === "USA" || rClean === "UNITEDSTATES") && existingClean !== "USA" && existingClean !== "UNITEDSTATES") {
                    map.set(key, r);
                    return;
                }
            }

            if (newCount > existingCount) {
                map.set(key, r);
            }
        };

        rows.forEach((r) => {
            const rawCode = (r.CountryCode || r.countryCode || "").toUpperCase().trim();
            const rawName = (r.CountryName || r.countryName || r.Title || "").toUpperCase().trim();
            const iso = resolveIsoCountryCode(rawCode, rawName);
            if (iso) setMapEntry(iso, r);
            if (rawCode) setMapEntry(rawCode, r);
            const clean = rawName.replace(/[^A-Z]/g, "");
            if (clean) setMapEntry(clean, r);

            if (clean === "INDIA" || clean === "IN" || clean === "REPUBLICOFINDIA") {
                setMapEntry("IN", r);
                setMapEntry("IND", r);
                setMapEntry("INDIA", r);
            }
            if (clean === "UNITEDSTATES" || clean === "USA") {
                setMapEntry("US", r);
                setMapEntry("USA", r);
                setMapEntry("UNITEDSTATES", r);
            }
            if (clean === "AUSTRALIA" || clean === "AU") {
                setMapEntry("AU", r);
                setMapEntry("AUS", r);
                setMapEntry("AUSTRALIA", r);
            }
            if (clean === "UNITEDKINGDOM" || clean === "UK") {
                setMapEntry("GB", r);
                setMapEntry("UK", r);
                setMapEntry("UNITEDKINGDOM", r);
            }
        });
        return map;
    }, [rows]);

    // Handle render frame
    const renderGlobe = useCallback(() => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const rect = container.getBoundingClientRect();
        const width = rect.width > 0 ? rect.width : 600;
        const currentHeight = rect.height > 0 ? rect.height : (height || 360);
        const dpr = window.devicePixelRatio || 1;

        if (canvas.width !== width * dpr || canvas.height !== currentHeight * dpr) {
            canvas.width = width * dpr;
            canvas.height = currentHeight * dpr;
        }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, currentHeight);

        const radius = Math.min(width, currentHeight) * 0.44 * scaleMultiplier;
        const cx = width / 2;
        const cy = currentHeight / 2;

        const projection = geoOrthographic()
            .scale(radius)
            .translate([cx, cy])
            .rotate(rotation)
            .clipAngle(90);

        const path = geoPath(projection, ctx);

        // 1. Draw Globe Sphere (Atmosphere & Ocean background)
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
        const oceanGrad = ctx.createRadialGradient(
            cx - radius * 0.3,
            cy - radius * 0.3,
            radius * 0.1,
            cx,
            cy,
            radius
        );

        if (isDark) {
            oceanGrad.addColorStop(0, "#1e293b"); // Deep slate blue
            oceanGrad.addColorStop(0.7, "#0f172a"); // Dark midnight
            oceanGrad.addColorStop(1, "#090d16"); // Deep space edge
        } else {
            oceanGrad.addColorStop(0, "#e0f2fe"); // Crisp sky tint
            oceanGrad.addColorStop(0.7, "#bae6fd"); // Light azure
            oceanGrad.addColorStop(1, "#7dd3fc"); // Horizon ocean blue
        }

        ctx.fillStyle = oceanGrad;
        ctx.fill();

        // 2. Draw Outer Atmosphere Halo / Glow
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
        ctx.lineWidth = isDark ? 2 : 1.5;
        ctx.strokeStyle = isDark ? "rgba(99, 102, 241, 0.4)" : "rgba(56, 189, 248, 0.5)";
        ctx.stroke();

        // 3. Draw Graticules (Latitude & Longitude grid lines on sphere)
        ctx.beginPath();
        const graticule = geoGraticule10();
        path(graticule);
        ctx.lineWidth = 0.5;
        ctx.strokeStyle = isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(15, 23, 42, 0.08)";
        ctx.stroke();

        // 4. Draw Country Polygons
        const features = (worldGeoData as any).features || [];
        for (const feature of features) {
            const p = feature.properties || {};
            const iso2 = (p.iso_a2 || "").toUpperCase().trim();
            const iso3 = (p.iso_a3 || p.adm0_a3 || "").toUpperCase().trim();
            const rawName = p.name || p.admin || "";
            const cleanName = rawName.toUpperCase().replace(/[^A-Z]/g, "");

            const matched = countryMap.get(iso2) || countryMap.get(iso3) || countryMap.get(cleanName);
            const isHovered = hoveredCountry && (hoveredCountry.matched === matched || hoveredCountry.rawName === rawName);

            ctx.beginPath();
            path(feature);

            if (matched) {
                const cColor = matched.Color || matched.color || getGlobeCountryColor(rawName, iso2);
                ctx.fillStyle = isHovered
                    ? (isDark ? "rgba(255, 255, 255, 0.9)" : cColor)
                    : cColor;
                ctx.globalAlpha = isHovered ? 0.95 : (isDark ? 0.55 : 0.45);
                ctx.fill();
                ctx.globalAlpha = 1.0;

                ctx.lineWidth = isHovered ? 2 : 0.8;
                ctx.strokeStyle = isHovered
                    ? (isDark ? "#ffffff" : "#0f172a")
                    : (isDark ? "rgba(255, 255, 255, 0.25)" : "rgba(255, 255, 255, 0.75)");
                ctx.stroke();
            } else {
                ctx.fillStyle = isDark ? "rgba(51, 65, 85, 0.4)" : "rgba(241, 245, 249, 0.8)";
                ctx.fill();
                ctx.lineWidth = 0.4;
                ctx.strokeStyle = isDark ? "rgba(71, 85, 105, 0.3)" : "rgba(203, 213, 225, 0.6)";
                ctx.stroke();
            }
        }

        // 5. Draw 3D Spherical Atmosphere Shading (Lighting highlight on sphere edge)
        const highlightGrad = ctx.createRadialGradient(
            cx - radius * 0.4,
            cy - radius * 0.4,
            radius * 0.1,
            cx,
            cy,
            radius
        );
        highlightGrad.addColorStop(0, "rgba(255, 255, 255, 0.15)");
        highlightGrad.addColorStop(0.7, "transparent");
        highlightGrad.addColorStop(1, isDark ? "rgba(0, 0, 0, 0.45)" : "rgba(15, 23, 42, 0.15)");

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, 2 * Math.PI);
        ctx.fillStyle = highlightGrad;
        ctx.fill();

        ctx.restore();
    }, [height, isDark, rotation, scaleMultiplier, countryMap, hoveredCountry]);

    // Animation Loop for Smooth Auto-Rotation
    useEffect(() => {
        const loop = () => {
            if (isAutoRotate && !isDragging && !hoveredCountry) {
                setRotation((prev) => [prev[0] + 0.25, prev[1], prev[2]]);
            }
            renderGlobe();
            animFrameRef.current = requestAnimationFrame(loop);
        };

        animFrameRef.current = requestAnimationFrame(loop);
        return () => {
            if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
        };
    }, [isAutoRotate, isDragging, hoveredCountry, renderGlobe]);

    // Pointer Interaction (Drag / Spin Globe)
    const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
        setIsDragging(true);
        setIsAutoRotate(false);
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
        dragStartRef.current = {
            x: e.clientX,
            y: e.clientY,
            rot: [...rotation],
        };
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container) return;

        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX;
        const clientY = e.clientY;
        const mouseX = clientX - rect.left;
        const mouseY = clientY - rect.top;

        if (isDragging && dragStartRef.current) {
            const dx = clientX - dragStartRef.current.x;
            const dy = clientY - dragStartRef.current.y;

            const newLambda = dragStartRef.current.rot[0] + dx * 0.35;
            const newPhi = Math.max(-80, Math.min(80, dragStartRef.current.rot[1] - dy * 0.35));

            setRotation([newLambda, newPhi, dragStartRef.current.rot[2]]);
            return;
        }

        // Hit Detection: Convert pixel coords to [lon, lat] and find hovered country
        const width = rect.width > 0 ? rect.width : 600;
        const currentHeight = rect.height > 0 ? rect.height : (height || 360);
        const radius = Math.min(width, currentHeight) * 0.44 * scaleMultiplier;
        const cx = width / 2;
        const cy = currentHeight / 2;

        const distFromCenter = Math.hypot(mouseX - cx, mouseY - cy);
        if (distFromCenter > radius) {
            if (hoveredCountry) {
                setHoveredCountry(null);
                setTooltipPos(null);
            }
            return;
        }

        const projection = geoOrthographic()
            .scale(radius)
            .translate([cx, cy])
            .rotate(rotation)
            .clipAngle(90);

        const inverted = projection.invert ? projection.invert([mouseX, mouseY]) : null;
        if (!inverted || isNaN(inverted[0]) || isNaN(inverted[1])) {
            if (hoveredCountry) {
                setHoveredCountry(null);
                setTooltipPos(null);
            }
            return;
        }

        // Test which country contains this point
        const features = (worldGeoData as any).features || [];
        let hit: any = null;

        for (const feature of features) {
            try {
                if (geoContains(feature, inverted)) {
                    const p = feature.properties || {};
                    const iso2 = (p.iso_a2 || "").toUpperCase().trim();
                    const iso3 = (p.iso_a3 || p.adm0_a3 || "").toUpperCase().trim();
                    const rawName = p.name || p.admin || "Country";
                    const cleanName = rawName.toUpperCase().replace(/[^A-Z]/g, "");

                    const matched = countryMap.get(iso2) || countryMap.get(iso3) || countryMap.get(cleanName);
                    hit = {
                        feature,
                        rawName,
                        iso2,
                        matched,
                    };
                    break;
                }
            } catch {
                // ignore
            }
        }

        if (hit) {
            setHoveredCountry(hit);
            setTooltipPos({ x: mouseX, y: mouseY });
        } else {
            setHoveredCountry(null);
            setTooltipPos(null);
        }
    };

    const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
        setIsDragging(false);
        try {
            (e.target as HTMLElement).releasePointerCapture(e.pointerId);
        } catch {
            // ignore
        }
    };

    // Zoom via Scroll Wheel
    const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.08 : -0.08;
        setScaleMultiplier((prev) => Math.max(0.6, Math.min(2.5, prev + delta)));
    };

    // Click on Country -> Drilldown / State View
    const handleClick = () => {
        if (hoveredCountry && hoveredCountry.matched && onCountryClick) {
            onCountryClick(hoveredCountry.matched);
        }
    };

    // Reset View to Initial Position
    const handleReset = () => {
        setRotation([-78, -20, 0]);
        setScaleMultiplier(1);
        setIsAutoRotate(true);
    };

    return (
        <div
            ref={containerRef}
            className={`w-full relative flex items-center justify-center select-none overflow-hidden ${className}`}
            style={{ height: `${height}px` }}
        >
            {/* 3D Canvas */}
            <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
                onClick={handleClick}
                className="cursor-grab active:cursor-grabbing touch-none"
                style={{ width: "100%", height: "100%" }}
            />

            {/* Quick 3D Controls Pill */}
            <div className="absolute top-2 left-2 z-10 flex items-center gap-1 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md px-2 py-1 rounded-full border border-gray-200/60 dark:border-slate-700/60 shadow-xs">
                <button
                    type="button"
                    onClick={() => setIsAutoRotate(!isAutoRotate)}
                    className="text-[10px] font-semibold text-gray-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors"
                    title={isAutoRotate ? "Pause auto-rotation" : "Resume auto-rotation"}
                >
                    {isAutoRotate ? "⏸️ Pause" : "▶️ Spin"}
                </button>
                <span className="text-gray-300 dark:text-slate-600">|</span>
                <button
                    type="button"
                    onClick={handleReset}
                    className="text-[10px] font-semibold text-gray-700 dark:text-slate-300 hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 transition-colors"
                    title="Reset 3D Globe orientation"
                >
                    🎯 Reset
                </button>
            </div>

            {/* Hover Tooltip Card — shown ONLY when SP provides a `Tooltip` column */}
            {showTooltips !== false && hoveredCountry?.matched && tooltipPos && (() => {
                const customTooltip = getRowCustomTooltip(hoveredCountry.matched);
                if (customTooltip === null) return null;
                return (
                    <div
                        className="absolute z-20 pointer-events-none transform -translate-x-1/2 -translate-y-full mb-3"
                        style={{
                            left: `${tooltipPos.x}px`,
                            top: `${tooltipPos.y - 10}px`,
                        }}
                    >
                        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md rounded-xl shadow-xl border border-gray-200 dark:border-slate-700 p-2.5 min-w-[140px] max-w-[240px] animate-in fade-in zoom-in-95 duration-150">
                            <div
                                className="text-[11.5px] text-gray-800 dark:text-slate-100 leading-relaxed"
                                dangerouslySetInnerHTML={{ __html: customTooltip }}
                            />
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}

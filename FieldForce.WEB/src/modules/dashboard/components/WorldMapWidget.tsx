import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useNavigate } from "react-router-dom";
import DashboardChartCard from "./DashboardChartCard";
import { FormSelect } from "../../../common/components/Forms";
import { getDashboardWidgetData, extractWidgetRows } from "../services/DashboardService";
import { useTheme } from "../../../contexts/ThemeContext";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import indiaGeoData from "../../../assets/geo/india_states.json";
import australiaGeoData from "../../../assets/geo/australia_states.json";
import usStatesGeoData from "../../../assets/geo/us_states.json";
import ukRegionsGeoData from "../../../assets/geo/uk_regions.json";
import worldGeoData from "../../../assets/geo/world_countries_lowres.json";
import InteractiveGlobe3D from "./InteractiveGlobe3D";
import type { GeoMapConfigSettings } from "../types/DashboardConfig.types";
import { DEFAULT_MAP_CONFIG } from "../types/DashboardConfig.types";

interface WorldMapWidgetProps {
    className?: string;
    title?: string;
    height?: number;
    componentId?: number;
    isExcel?: boolean;
    isPdf?: boolean;
    filterParams?: Record<string, any>;
    formId?: number;
    controlName?: string;
    isFilterEnabled?: boolean;
    isFullscreen?: boolean;
    drilldownStoreProcedure?: string;
    componentTypeId?: number;
    componentFilters?: any[];
    chartConfig?: any;
    mapConfig?: GeoMapConfigSettings;
    chartType?: string;
    refreshIntervalSecond?: number | null;
    onCountriesLoaded?: (countries: { label: string; value: string }[]) => void;
    onCountryFocusChange?: (country: string) => void;
}

// Coordinates dictionary for Country Centroids
export const COUNTRY_COORDINATES: Record<string, [number, number]> = {
    IN: [22.3511, 78.6677],
    US: [37.0902, -95.7129],
    CN: [35.8617, 104.1954],
    AU: [-25.2744, 133.7751],
    BR: [-14.235, -51.9253],
    JP: [36.2048, 138.2529],
    GB: [55.3781, -3.436],
    DE: [51.1657, 10.4515],
    FR: [46.2276, 2.2137],
    RU: [61.524, 105.3188],
    CA: [56.1304, -106.3468],
    ZA: [-30.5595, 22.9375],
    NP: [28.3949, 84.124],
    BD: [23.685, 90.3563],
    DZ: [28.0339, 1.6596],
    NO: [60.472, 8.4689],
    PH: [12.8797, 121.774],
    YE: [15.5527, 48.5164],
    ZW: [-19.0154, 29.1549],
    EG: [26.8206, 30.8025],
    SG: [1.3521, 103.8198],
    TH: [15.87, 100.9925],
    MY: [4.2105, 101.9758],
    ID: [-0.7893, 113.9213],
    NZ: [-40.9006, 174.886],
    PK: [30.3753, 69.3451],
    LK: [7.8731, 80.7718],
    AE: [23.4241, 53.8478],
    SA: [23.8859, 45.0792],
    VN: [14.0583, 108.2772],
    KE: [-0.0236, 37.9062],
    MX: [23.6345, -102.5528],
    IT: [41.8719, 12.5674],
    ES: [40.4637, -3.7492],
    TR: [38.9637, 35.2433],
    // Microstates / Islands / Nations omitted from low-res world GeoJSON
    BH: [26.0667, 50.5577],
    MV: [3.2028, 73.2207],
    MU: [-20.3484, 57.5522],
    SC: [-4.6796, 55.492],
    AG: [17.0608, -61.7964],
    BB: [13.1939, -59.5432],
    MT: [35.9375, 14.3754],
    AD: [42.5063, 1.5218],
    MC: [43.7384, 7.4246],
    LI: [47.166, 9.5554],
    SM: [43.9424, 12.4578],
    LU: [49.8153, 6.1296],
    HK: [22.3193, 114.1694],
    MO: [22.1987, 113.5439],
    QA: [25.3548, 51.1839],
    KW: [29.3117, 47.4818],
    OM: [21.4735, 55.9754],
    AF: [33.9391, 67.71],
    NE: [17.6078, 8.0817],
    AO: [-11.2027, 17.8739],
    NG: [9.082, 8.6753],
    GH: [7.9465, -1.0232],
};

const MICROSTATE_NAME_TO_ISO: Record<string, string> = {
    BAHRAIN: "BH",
    MALDIVES: "MV",
    MAURITIUS: "MU",
    SEYCHELLES: "SC",
    ANTIGUAANDBARBUDA: "AG",
    BARBADOS: "BB",
    MALTA: "MT",
    ANDORRA: "AD",
    MONACO: "MC",
    LIECHTENSTEIN: "LI",
    SANMARINO: "SM",
    LUXEMBOURG: "LU",
    HONGKONG: "HK",
    MACAU: "MO",
    QATAR: "QA",
    KUWAIT: "KW",
    OMAN: "OM",
    NIGER: "NE",
    ANGOLA: "AO",
    NIGERIA: "NG",
    GHANA: "GH",
};

// Curated Country Focus Configurations ensuring snug, full-screen/widget fit ("Full Focus")
// Excludes distant overseas islands (e.g. Andaman/Nicobar for India, Alaska/Hawaii for US) from initial bounds calculation
export const COUNTRY_FOCUS_CONFIG: Record<string, { center: [number, number]; zoom: number; bounds?: [[number, number], [number, number]] }> = {
    IN: {
        center: [22.8, 79.5],
        zoom: 4.6,
        bounds: [[8.2, 68.2], [35.5, 93.0]], // Mainland India bounding box
    },
    US: {
        center: [38.5, -96.5],
        zoom: 4.2,
        bounds: [[24.5, -125.0], [49.5, -66.9]], // Contiguous USA
    },
    AU: {
        center: [-25.5, 134.0],
        zoom: 4.0,
        bounds: [[-43.7, 112.5], [-10.0, 154.0]],
    },
    GB: {
        center: [54.5, -3.2],
        zoom: 5.5,
        bounds: [[49.8, -8.5], [59.0, 2.0]],
    },
    CN: {
        center: [35.0, 103.0],
        zoom: 4.0,
        bounds: [[18.2, 73.5], [53.5, 134.8]],
    },
    CA: {
        center: [56.0, -96.0],
        zoom: 3.5,
    },
    BR: {
        center: [-14.0, -52.0],
        zoom: 4.0,
        bounds: [[-33.8, -73.9], [5.3, -34.7]],
    },
    DE: {
        center: [51.2, 10.4],
        zoom: 5.8,
        bounds: [[47.2, 5.8], [55.1, 15.1]],
    },
    FR: {
        center: [46.6, 2.2],
        zoom: 5.6,
        bounds: [[41.3, -5.1], [51.1, 9.6]],
    },
    RU: {
        center: [61.0, 95.0],
        zoom: 3.0,
    },
    JP: {
        center: [36.5, 138.0],
        zoom: 5.5,
        bounds: [[30.0, 128.0], [45.5, 146.0]],
    },
};

// Find matching country feature in bundled world GeoJSON by ISO code or normalized name
export const findWorldCountryFeature = (name: string, iso?: string): any | null => {
    try {
        const features = (worldGeoData as any).features || [];
        const cleanIso = (iso || "").toUpperCase().trim();
        const cleanName = (name || "").toUpperCase().replace(/[^A-Z]/g, "");
        if (!cleanIso && !cleanName) return null;

        return features.find((f: any) => {
            const p = f.properties || {};
            const pIso2 = (p.iso_a2 && p.iso_a2 !== "-99" ? p.iso_a2 : p.wb_a2 || p.postal || "").toUpperCase().trim();
            const pIso3 = (p.iso_a3 && p.iso_a3 !== "-99" ? p.iso_a3 : p.adm0_a3 || p.wb_a3 || "").toUpperCase().trim();
            if (cleanIso && (pIso2 === cleanIso || pIso3 === cleanIso)) return true;

            if (cleanName) {
                const candidates = [p.name, p.name_long, p.admin, p.sovereignt, p.brk_name, p.formal_en];
                return candidates.some((c) => c && String(c).toUpperCase().replace(/[^A-Z]/g, "") === cleanName);
            }
            return false;
        }) || null;
    } catch {
        return null;
    }
};

// Fallback centroid resolver for any country in the world
export const getCountryFocusCoords = (name: string, iso: string): [number, number] | null => {
    const cleanIso = (iso || "").toUpperCase();
    if (cleanIso && COUNTRY_COORDINATES[cleanIso]) {
        return COUNTRY_COORDINATES[cleanIso];
    }
    const resolvedIso = resolveIsoCountryCode("", name);
    if (resolvedIso && COUNTRY_COORDINATES[resolvedIso]) {
        return COUNTRY_COORDINATES[resolvedIso];
    }
    const feat = findWorldCountryFeature(name, cleanIso || resolvedIso);
    if (feat?.geometry) {
        try {
            const bounds = L.geoJSON(feat).getBounds();
            if (bounds.isValid()) {
                const c = bounds.getCenter();
                return [c.lat, c.lng];
            }
        } catch {
            // ignore
        }
    }
    return null;
};

// Shared helper to frame a Leaflet map snugly onto any country
const focusMapOnCountry = (map: any, countryName: string, iso: string) => {
    if (!map) return;
    const clean = (countryName || "").toUpperCase().replace(/[^A-Z]/g, "");
    const isIndia = iso === "IN" || clean === "INDIA";
    const focusConfig = (iso && COUNTRY_FOCUS_CONFIG[iso]) || (isIndia ? COUNTRY_FOCUS_CONFIG.IN : null);

    map.invalidateSize();
    if (focusConfig?.bounds) {
        try {
            map.fitBounds(L.latLngBounds(focusConfig.bounds), { padding: [4, 4], maxZoom: 6.5, animate: false });
            return;
        } catch { }
    }

    if (focusConfig) {
        safeFlyTo(map, focusConfig.center, focusConfig.zoom);
        return;
    }

    // Try exact polygon bounds from worldGeoData for any of the 177 countries
    const feat = findWorldCountryFeature(countryName, iso);
    if (feat) {
        try {
            const bounds = L.geoJSON(feat).getBounds();
            if (bounds.isValid()) {
                map.fitBounds(bounds, { padding: [12, 12], maxZoom: 6.5, animate: false });
                return;
            }
        } catch { }
    }

    // Fallback to curated / microstate coordinates
    const coords = (iso && COUNTRY_COORDINATES[iso]) || getCountryFocusCoords(countryName, iso);
    if (coords) {
        safeFlyTo(map, coords, 5.5);
    }
};

// Safe wrapper around Leaflet navigation preventing NaN/division-by-zero crashes
const safeFlyTo = (m: any, center: [number, number], zoom: number, _options?: any) => {
    if (!m) return;
    if (!center || !Array.isArray(center) || typeof center[0] !== "number" || typeof center[1] !== "number" || isNaN(center[0]) || isNaN(center[1])) return;
    try {
        const size = m.getSize();
        if (!size || size.x <= 0 || size.y <= 0) {
            m.setView(center, zoom);
            return;
        }
        // Use setView without async hyperbolic flight animation to completely prevent Leaflet's (NaN, NaN) crash in _frame
        m.setView(center, zoom, { animate: false });
    } catch {
        try {
            m.setView(center, zoom);
        } catch {
            // ignore
        }
    }
};

// Complete coordinates dictionary for Indian and Major States
const STATE_COORDINATES: Record<string, [number, number]> = {
    GUJARAT: [22.2587, 71.1924],
    MAHARASHTRA: [19.7515, 75.7139],
    RAJASTHAN: [27.0238, 74.2179],
    KARNATAKA: [15.3173, 75.7139],
    TAMILNADU: [11.1271, 78.6569],
    "TAMIL NADU": [11.1271, 78.6569],
    UTTARPRADESH: [26.8467, 80.9462],
    "UTTAR PRADESH": [26.8467, 80.9462],
    MADHYAPRADESH: [22.9734, 78.6569],
    "MADHYA PRADESH": [22.9734, 78.6569],
    WESTBENGAL: [22.9868, 87.855],
    "WEST BENGAL": [22.9868, 87.855],
    PUNJAB: [31.1471, 75.3412],
    HARYANA: [29.0588, 76.0856],
    DELHI: [28.7041, 77.1025],
    KERALA: [10.8505, 76.2711],
    ANDHRAPRADESH: [15.9129, 79.74],
    "ANDHRA PRADESH": [15.9129, 79.74],
    TELANGANA: [18.1124, 79.0193],
    BIHAR: [25.0961, 85.3131],
    ODISHA: [20.9517, 85.0985],
    ORISSA: [20.9517, 85.0985],
    ASSAM: [26.2006, 92.9376],
    GOA: [15.2993, 74.124],
    "JAMMU AND KASHMIR": [33.7782, 76.5762],
    "JAMMU & KASHMIR": [33.7782, 76.5762],
    HIMACHALPRADESH: [31.1048, 77.1734],
    "HIMACHAL PRADESH": [31.1048, 77.1734],
    UTTARAKHAND: [30.0668, 79.0193],
    JHARKHAND: [23.6102, 85.2799],
    CHHATTISGARH: [21.2787, 81.8661],
    TRIPURA: [23.9408, 91.9882],
    MEGHALAYA: [25.467, 91.3662],
    MANIPUR: [24.6637, 93.9063],
    NAGALAND: [26.1584, 94.5624],
    SIKKIM: [27.533, 88.5122],
    "ARUNACHAL PRADESH": [28.218, 94.7278],
    ARUNACHALPRADESH: [28.218, 94.7278],
    MIZORAM: [23.1645, 92.9376],
    CHANDIGARH: [30.7333, 76.7794],
    PUDUCHERRY: [11.9416, 79.8083],
    PONDICHERRY: [11.9416, 79.8083],
    LADAKH: [34.1526, 77.5771],
    LAKSHADWEEP: [10.5667, 72.6417],
    "DADRA AND NAGAR HAVELI": [20.1809, 73.0169],
    "DAMAN AND DIU": [20.4283, 72.8397],
    "ANDAMAN AND NICOBAR": [11.7401, 92.6586],
    "ANDAMAN & NICOBAR": [11.7401, 92.6586],
    "ANDAMAN AND NICOBAR ISLANDS": [11.7401, 92.6586],
    CALIFORNIA: [36.7783, -119.4179],
    TEXAS: [31.9686, -99.9018],
    NEWYORK: [40.7128, -74.006],
    "NEW YORK": [40.7128, -74.006],
    FLORIDA: [27.6648, -81.5158],
    "NORTH CAROLINA": [35.7596, -79.0193],
    NORTHCAROLINA: [35.7596, -79.0193],
    PENNSYLVANIA: [41.2033, -77.1945],
    "SOUTH CAROLINA": [33.8361, -81.1637],
    SOUTHCAROLINA: [33.8361, -81.1637],
    TENNESSEE: [35.5175, -86.5804],
    // United Kingdom Regions
    ENGLAND: [52.3555, -1.1743],
    SCOTLAND: [56.4907, -4.2026],
    WALES: [52.1307, -3.7837],
    "NORTHERN IRELAND": [54.7877, -6.4923],
    NORTHERNIRELAND: [54.7877, -6.4923],
    // Australian States & Territories
    "NEW SOUTH WALES": [-31.8402, 145.6128],
    NEWSOUTHWALES: [-31.8402, 145.6128],
    NSW: [-31.8402, 145.6128],
    VICTORIA: [-37.0201, 144.9646],
    VIC: [-37.0201, 144.9646],
    QUEENSLAND: [-20.9176, 142.7028],
    QLD: [-20.9176, 142.7028],
    "WESTERN AUSTRALIA": [-25.0423, 117.7932],
    WESTERNAUSTRALIA: [-25.0423, 117.7932],
    WA: [-25.0423, 117.7932],
    "SOUTH AUSTRALIA": [-30.0002, 136.2092],
    SOUTHAUSTRALIA: [-30.0002, 136.2092],
    SA: [-30.0002, 136.2092],
    TASMANIA: [-41.6401, 146.3159],
    TAS: [-41.6401, 146.3159],
    "NORTHERN TERRITORY": [-19.4914, 132.5510],
    NORTHERNTERRITORY: [-19.4914, 132.5510],
    NT: [-19.4914, 132.5510],
    "AUSTRALIAN CAPITAL TERRITORY": [-35.4735, 149.0124],
    AUSTRALIANCAPITALTERRITORY: [-35.4735, 149.0124],
    ACT: [-35.4735, 149.0124],
};

// Beautiful, harmonized, vibrant color palette ensuring every state looks distinct
const STATE_DISTINCT_PALETTE = [
    "#3b82f6", // Vibrant Blue (Gujarat)
    "#10b981", // Emerald Green (Maharashtra)
    "#f59e0b", // Amber Orange (Rajasthan)
    "#8b5cf6", // Violet Purple (Madhya Pradesh)
    "#ec4899", // Rose Pink (Uttar Pradesh)
    "#06b6d4", // Cyan Teal (Karnataka)
    "#f97316", // Warm Orange (Tamil Nadu)
    "#14b8a6", // Teal (Andhra Pradesh)
    "#a855f7", // Deep Purple (West Bengal)
    "#84cc16", // Lime Green (Punjab)
    "#e11d48", // Crimson Red (Haryana)
    "#0ea5e9", // Sky Blue (Bihar)
    "#6366f1", // Indigo (Kerala)
    "#d946ef", // Fuchsia (Odisha)
    "#22c55e", // Bright Green (Telangana)
    "#f43f5e", // Coral (Assam)
    "#eab308", // Golden Yellow (Chhattisgarh)
    "#0284c7", // Ocean Blue (Jharkhand)
    "#16a34a", // Forest Green (Uttarakhand)
    "#9333ea", // Royal Purple (Himachal Pradesh)
    "#ca8a04", // Mustard (Goa)
    "#4f46e5", // Electric Indigo (Jammu & Kashmir)
    "#db2777", // Hot Pink (Tripura)
    "#059669", // Pine Green (Manipur)
    "#c026d3", // Orchid (Meghalaya)
    "#ea580c", // Burnt Orange (Nagaland)
    "#2563eb", // Royal Blue (Mizoram)
    "#65a30d", // Olive Lime (Sikkim)
    "#dc2626", // Red (Arunachal Pradesh)
    "#0891b2", // Deep Cyan (Delhi)
    "#7c3aed", // Indigo Violet (Chandigarh)
    "#be185d", // Ruby (Puducherry)
];

export const getStateDistinctColor = (name: string): string => {
    const raw = (name || "").toUpperCase().trim();
    // Handcrafted high-contrast assignments for neighboring states
    if (raw.includes("GUJARAT")) return "#3b82f6"; // Blue
    if (raw.includes("MAHARASHTRA")) return "#10b981"; // Emerald Green
    if (raw.includes("RAJASTHAN")) return "#f59e0b"; // Amber Orange
    if (raw.includes("MADHYA PRADESH")) return "#8b5cf6"; // Purple
    if (raw.includes("UTTAR PRADESH")) return "#ec4899"; // Rose Pink
    if (raw.includes("KARNATAKA")) return "#06b6d4"; // Cyan
    if (raw.includes("TAMIL NADU")) return "#f97316"; // Warm Orange
    if (raw.includes("ANDHRA PRADESH")) return "#14b8a6"; // Teal
    if (raw.includes("WEST BENGAL")) return "#a855f7"; // Violet
    if (raw.includes("PUNJAB")) return "#84cc16"; // Lime
    if (raw.includes("HARYANA")) return "#e11d48"; // Crimson Red
    if (raw.includes("BIHAR")) return "#0ea5e9"; // Sky Blue
    if (raw.includes("KERALA")) return "#6366f1"; // Indigo
    if (raw.includes("ODISHA") || raw.includes("ORISSA")) return "#d946ef"; // Fuchsia
    if (raw.includes("TELANGANA")) return "#22c55e"; // Bright Green
    if (raw.includes("ASSAM")) return "#f43f5e"; // Coral
    if (raw.includes("CHHATTISGARH")) return "#eab308"; // Golden Yellow
    if (raw.includes("JHARKHAND")) return "#0284c7"; // Ocean Blue
    if (raw.includes("UTTARAKHAND")) return "#16a34a"; // Forest Green
    if (raw.includes("HIMACHAL")) return "#9333ea"; // Royal Purple
    if (raw.includes("GOA")) return "#ca8a04"; // Mustard
    if (raw.includes("JAMMU") || raw.includes("KASHMIR") || raw.includes("LADAKH")) return "#4f46e5";
    if (raw.includes("DELHI")) return "#0891b2";
    // Australian States
    if (raw.includes("NEW SOUTH WALES") || raw === "NSW") return "#0284c7"; // Ocean Blue
    if (raw.includes("VICTORIA") || raw === "VIC") return "#10b981"; // Emerald Green
    if (raw.includes("QUEENSLAND") || raw === "QLD") return "#f59e0b"; // Amber Orange
    if (raw.includes("WESTERN AUSTRALIA") || raw === "WA") return "#8b5cf6"; // Violet Purple
    if (raw.includes("SOUTH AUSTRALIA") || raw === "SA") return "#ec4899"; // Rose Pink
    if (raw.includes("TASMANIA") || raw === "TAS") return "#06b6d4"; // Cyan Teal
    if (raw.includes("NORTHERN TERRITORY") || raw === "NT") return "#f97316"; // Warm Orange
    if (raw.includes("AUSTRALIAN CAPITAL") || raw === "ACT") return "#14b8a6"; // Teal
    // UK Regions
    if (raw.includes("ENGLAND")) return "#3b82f6"; // Vibrant Blue
    if (raw.includes("SCOTLAND")) return "#06b6d4"; // Cyan
    if (raw.includes("WALES")) return "#10b981"; // Emerald
    if (raw.includes("NORTHERN IRELAND")) return "#f59e0b"; // Amber Orange
    // US States
    if (raw.includes("CALIFORNIA") || raw === "CA") return "#0284c7";
    if (raw.includes("TEXAS") || raw === "TX") return "#f97316";
    if (raw.includes("NEW YORK") || raw === "NY") return "#8b5cf6";
    if (raw.includes("NORTH CAROLINA") || raw === "NC") return "#10b981";
    if (raw.includes("SOUTH CAROLINA") || raw === "SC") return "#ec4899";
    if (raw.includes("TENNESSEE") || raw === "TN") return "#eab308";
    if (raw.includes("PENNSYLVANIA") || raw === "PA") return "#059669";

    const stripped = raw.replace(/[^A-Z]/g, "");
    let hash = 0;
    for (let i = 0; i < stripped.length; i++) {
        hash = (hash * 31 + stripped.charCodeAt(i)) & 0xffffffff;
    }
    const idx = Math.abs(hash) % STATE_DISTINCT_PALETTE.length;
    return STATE_DISTINCT_PALETTE[idx];
};

const getFeatureStateName = (properties: any): string => {
    if (!properties) return "";
    return (
        properties.shapeName ||
        properties.name ||
        properties.NAME_1 ||
        properties.st_nm ||
        properties.STATE_NAME ||
        properties.admin1Name ||
        properties.name_en ||
        properties.adm1_name ||
        properties.NAME ||
        ""
    );
};

const matchStateRow = (featureName: string, rowMap: Map<string, any>): any => {
    if (!featureName) return null;
    const clean = featureName.toUpperCase().replace(/[^A-Z]/g, "");
    if (rowMap.has(clean)) return rowMap.get(clean);

    for (const [key, val] of rowMap.entries()) {
        if (clean.includes(key) || key.includes(clean)) {
            return val;
        }
    }
    return null;
};

const getStateCoordinates = (name: string): [number, number] | undefined => {
    const raw = (name || "").toUpperCase().trim();
    if (STATE_COORDINATES[raw]) return STATE_COORDINATES[raw];
    const stripped = raw.replace(/[^A-Z]/g, "");
    for (const [key, coords] of Object.entries(STATE_COORDINATES)) {
        const keyStripped = key.replace(/[^A-Z]/g, "");
        if (keyStripped === stripped || stripped.includes(keyStripped) || keyStripped.includes(stripped)) return coords;
    }
    return undefined;
};

// Interface for dynamic metrics parsed from any Stored Procedure
interface DynamicMetric {
    key: string;
    label: string;
    value: any;
    formatted: string;
    icon: string;
    isCurrency: boolean;
}

const SYSTEM_COLUMNS = new Set([
    "statemasterid", "countrymasterid", "citymasterid",
    "statecode", "countrycode", "citycode",
    "statename", "countryname", "cityname",
    "title", "currentlevel", "datalevel", "groupby",
    "drilldowncritarea", "isdrilldownenable", "color",
    "displayorder", "sourceformid", "categorymasterid", "clientid",
    "currencysymbol", "currency", "currencycode", "isactive", "isdeleted",
    "tooltip", "tooltiptext", "tooltiphtml"
]);

/**
 * Extracts explicit custom tooltip text/HTML if SP returns a `Tooltip` column.
 */
export const getRowCustomTooltip = (row: any): string | null => {
    if (!row || typeof row !== "object") return null;
    for (const [key, val] of Object.entries(row)) {
        const lk = key.toLowerCase();
        if (lk === "tooltip" || lk === "tooltiphtml" || lk === "tooltiptext") {
            if (val !== null && val !== undefined && String(val).trim() !== "") {
                return String(val).trim().replace(/\r?\n/g, "<br/>");
            }
        }
    }
    return null;
};

export const getRowMetrics = (row: any): DynamicMetric[] => {
    if (!row || typeof row !== "object") return [];

    const curr = row.CurrencySymbol || row.currencySymbol || row.Currency || row.currency || "";
    const metrics: DynamicMetric[] = [];

    for (const [key, val] of Object.entries(row)) {
        if (val === null || val === undefined) continue;
        const lowerKey = key.toLowerCase();
        if (SYSTEM_COLUMNS.has(lowerKey)) continue;
        if (typeof val === "object" || typeof val === "function") continue;

        const numVal = Number(val);
        const isNumeric = !isNaN(numVal) && typeof val !== "boolean";

        const isMoney =
            lowerKey.includes("sales") ||
            lowerKey.includes("revenue") ||
            lowerKey.includes("amount") ||
            lowerKey.includes("price") ||
            lowerKey.includes("cost") ||
            lowerKey.includes("profit") ||
            lowerKey.includes("budget");

        const prettyLabel = key
            .replace(/([A-Z])/g, " $1")
            .replace(/_/g, " ")
            .trim();

        let icon = "📊";
        if (isMoney) icon = "💰";
        else if (lowerKey.includes("city")) icon = "🏢";
        else if (lowerKey.includes("state")) icon = "📍";
        else if (lowerKey.includes("order")) icon = "📦";
        else if (lowerKey.includes("customer") || lowerKey.includes("user")) icon = "👥";
        else if (lowerKey.includes("invoice") || lowerKey.includes("bill")) icon = "🧾";
        else if (lowerKey.includes("target")) icon = "🎯";

        let formattedStr = String(val);
        if (isNumeric) {
            formattedStr = isMoney && curr
                ? `${curr}${numVal.toLocaleString()}`
                : numVal.toLocaleString();
        }

        metrics.push({
            key,
            label: prettyLabel,
            value: val,
            formatted: formattedStr,
            icon,
            isCurrency: isMoney,
        });
    }

    return metrics;
};

const isCountryWordMatch = (raw: string, targets: string[]): boolean => {
    const clean = (raw || "").toUpperCase().trim();
    if (!clean) return false;
    const cleanNoSpecial = clean.replace(/[^A-Z0-9]/g, "");
    if (targets.some(t => cleanNoSpecial === t.replace(/[^A-Z0-9]/g, ""))) return true;
    const words = clean.split(/[^A-Z0-9]+/);
    return targets.some(t => words.includes(t));
};

export const resolveIsoCountryCode = (code: string, name?: string): string => {
    const rawName = (name || "").toUpperCase().trim();
    // 1. First priority: Strict word/exact matching against known countries
    if (isCountryWordMatch(rawName, ["INDIA"])) return "IN";
    if (isCountryWordMatch(rawName, ["UNITED STATES", "USA", "AMERICA"])) return "US";
    if (isCountryWordMatch(rawName, ["CHINA"])) return "CN";
    if (isCountryWordMatch(rawName, ["AUSTRALIA"])) return "AU";
    if (isCountryWordMatch(rawName, ["JAPAN"])) return "JP";
    if (isCountryWordMatch(rawName, ["BRAZIL"])) return "BR";
    if (isCountryWordMatch(rawName, ["CANADA"])) return "CA";
    if (isCountryWordMatch(rawName, ["RUSSIA"])) return "RU";
    if (isCountryWordMatch(rawName, ["UNITED KINGDOM", "ENGLAND", "UK", "GREAT BRITAIN"])) return "GB";
    if (isCountryWordMatch(rawName, ["GERMANY"])) return "DE";
    if (isCountryWordMatch(rawName, ["FRANCE"])) return "FR";
    if (isCountryWordMatch(rawName, ["SOUTH AFRICA"])) return "ZA";
    if (isCountryWordMatch(rawName, ["NEPAL"])) return "NP";
    if (isCountryWordMatch(rawName, ["BANGLADESH"])) return "BD";
    if (isCountryWordMatch(rawName, ["ALGERIA"])) return "DZ";
    if (isCountryWordMatch(rawName, ["NORWAY"])) return "NO";
    if (isCountryWordMatch(rawName, ["PHILIPPINES"])) return "PH";
    if (isCountryWordMatch(rawName, ["YEMEN"])) return "YE";
    if (isCountryWordMatch(rawName, ["ZIMBABWE"])) return "ZW";
    if (isCountryWordMatch(rawName, ["AFGHANISTAN"])) return "AF";
    if (isCountryWordMatch(rawName, ["EGYPT"])) return "EG";
    if (isCountryWordMatch(rawName, ["SINGAPORE"])) return "SG";
    if (isCountryWordMatch(rawName, ["THAILAND"])) return "TH";
    if (isCountryWordMatch(rawName, ["MALAYSIA"])) return "MY";
    if (isCountryWordMatch(rawName, ["INDONESIA"])) return "ID";
    if (isCountryWordMatch(rawName, ["NEW ZEALAND"])) return "NZ";
    if (isCountryWordMatch(rawName, ["PAKISTAN"])) return "PK";
    if (isCountryWordMatch(rawName, ["SRI LANKA"])) return "LK";
    if (isCountryWordMatch(rawName, ["UNITED ARAB EMIRATES", "UAE"])) return "AE";
    if (isCountryWordMatch(rawName, ["SAUDI ARABIA", "SAUDI"])) return "SA";
    if (isCountryWordMatch(rawName, ["VIETNAM"])) return "VN";
    if (isCountryWordMatch(rawName, ["KENYA"])) return "KE";
    if (isCountryWordMatch(rawName, ["MEXICO"])) return "MX";
    if (isCountryWordMatch(rawName, ["ITALY"])) return "IT";
    if (isCountryWordMatch(rawName, ["SPAIN"])) return "ES";
    if (isCountryWordMatch(rawName, ["TURKEY"])) return "TR";

    // 2. Second priority: ISO code if valid
    const cleanCode = (code || "").toUpperCase().trim();
    if (cleanCode && (COUNTRY_COORDINATES[cleanCode] || cleanCode.length === 2 || cleanCode.length === 3)) {
        return cleanCode;
    }

    // 3. Microstate / alias lookup by normalized alpha name
    const cleanAlpha = rawName.replace(/[^A-Z]/g, "");
    if (cleanAlpha && MICROSTATE_NAME_TO_ISO[cleanAlpha]) {
        return MICROSTATE_NAME_TO_ISO[cleanAlpha];
    }

    // 4. Lookup in bundled worldGeoData (covers 177 countries)
    const feat = findWorldCountryFeature(rawName, cleanCode);
    if (feat?.properties) {
        const p = feat.properties;
        const pIso2 = (p.iso_a2 && p.iso_a2 !== "-99" ? p.iso_a2 : p.wb_a2 || p.postal || "").toUpperCase().trim();
        if (pIso2 && pIso2 !== "-99") return pIso2;
    }

    return cleanCode || "";
};

// Complete ISO-2 to ISO-3 mapping (auto-populated from worldGeoData + microstates)
const ISO2_TO_ISO3: Record<string, string> = (() => {
    const map: Record<string, string> = {
        IN: "IND", AU: "AUS", US: "USA", GB: "GBR", CA: "CAN", DE: "DEU", FR: "FRA", IT: "ITA",
        JP: "JPN", BR: "BRA", CN: "CHN", RU: "RUS", ZA: "ZAF", NP: "NPL", ES: "ESP", MX: "MEX",
        AE: "ARE", SA: "SAU", NZ: "NZL", PK: "PAK", BD: "BGD", ID: "IDN", SG: "SGP", MY: "MYS",
        TH: "THA", VN: "VNM", EG: "EGY", TR: "TUR", AR: "ARG", CL: "CHL", CO: "COL", NL: "NLD",
        BE: "BEL", CH: "CHE", AT: "AUT", SE: "SWE", NO: "NOR", FI: "FIN", DK: "DNK", PL: "POL",
        CZ: "CZE", PT: "PRT", GR: "GRC", IE: "IRL", IL: "ISR", KR: "KOR", PH: "PHL", NG: "NGA",
        KE: "KEN", DZ: "DZA", GH: "GHA", QA: "QAT", KW: "KWT", OM: "OMN", BH: "BHR", MV: "MDV",
        MU: "MUS", SC: "SYC", AG: "ATG", BB: "BRB", MT: "MLT", AD: "AND", MC: "MCO", LI: "LIE",
        SM: "SMR", LU: "LUX", HK: "HKG", MO: "MAC", NE: "NER", AF: "AFG", AO: "AGO"
    };
    try {
        const features = (worldGeoData as any).features || [];
        features.forEach((f: any) => {
            const p = f.properties || {};
            const iso2 = (p.iso_a2 && p.iso_a2 !== "-99" ? p.iso_a2 : p.wb_a2 || p.postal || "").toUpperCase().trim();
            const iso3 = (p.iso_a3 && p.iso_a3 !== "-99" ? p.iso_a3 : p.adm0_a3 || p.wb_a3 || "").toUpperCase().trim();
            if (iso2 && iso2.length === 2 && iso3 && iso3.length === 3 && !map[iso2]) {
                map[iso2] = iso3;
            }
        });
    } catch { }
    return map;
})();

// Global in-memory cache pre-populated with offline bundles for instant 0ms response
const geoCache = new Map<string, any>();
geoCache.set("IN", indiaGeoData);
geoCache.set("AU", australiaGeoData);
geoCache.set("US", usStatesGeoData);
geoCache.set("GB", ukRegionsGeoData);

/**
 * Helper to extract unique, clean country list from result rows
 */
export function extractCountryOptions(rows: any[]): { label: string; value: string }[] {
    if (!Array.isArray(rows) || rows.length === 0) return [];
    const cMap = new Map<string, { label: string; value: string }>();

    rows.forEach((r) => {
        if (!r || typeof r !== "object") return;
        const ent = String(r.EntityType || r.entityType || "").toUpperCase();
        // Exclude individual state rows from country list
        if (ent === "STATE") return;

        const rawName = (r.CountryName || r.countryName || r.Title || "").trim();
        if (!rawName) return;

        // Filter out test/dummy strings
        if (rawName.length > 25 || /^[^a-zA-Z]+$/.test(rawName)) return;

        const rawCode = (r.CountryCode || r.countryCode || "").toUpperCase().trim();
        const iso = resolveIsoCountryCode(rawCode, rawName);
        const cleanKey = iso || rawName.toUpperCase().replace(/[^A-Z]/g, "");

        let displayName = rawName;
        if (iso === "IN" || cleanKey === "INDIA") displayName = "India";
        else if (iso === "US" || cleanKey === "USA" || cleanKey === "UNITEDSTATES") displayName = "United States";
        else if (iso === "AU" || cleanKey === "AUSTRALIA") displayName = "Australia";
        else if (iso === "GB" || cleanKey === "UNITEDKINGDOM" || cleanKey === "UK") displayName = "United Kingdom";

        // If it's a test string or state stored as country in test DB, skip it
        if (cleanKey.includes("ABCDEF") || cleanKey.includes("ANDAMAN") || cleanKey === "TESTING") return;

        if (!cMap.has(displayName)) {
            cMap.set(displayName, { label: displayName, value: displayName });
        }
    });

    return Array.from(cMap.values()).sort((a, b) => a.label.localeCompare(b.label));
}

export default function WorldMapWidget({
    className = "",
    title = "Sales Mapping by Country",
    height = 360,
    componentId,
    controlName,
    filterParams,
    formId,
    drilldownStoreProcedure,
    chartConfig,
    mapConfig,
    onCountriesLoaded,
    onCountryFocusChange,
}: WorldMapWidgetProps) {
    const navigate = useNavigate();
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstanceRef = useRef<any>(null);
    const markersGroupRef = useRef<any>(null);
    const tileLayerRef = useRef<any>(null);

    // Merge custom Map Settings with defaults & chartSettingsJson (mapConfig has highest priority)
    const effectiveMapConfig: GeoMapConfigSettings = useMemo(() => {
        return {
            ...DEFAULT_MAP_CONFIG,
            ...(typeof chartConfig === "object" ? chartConfig : {}),
            ...(chartConfig?.mapConfig || {}),
            ...(mapConfig || {}),
        };
    }, [chartConfig, mapConfig]);

    const initialFocusCountry = effectiveMapConfig.defaultFocusCountry || "";

    const [rows, setRows] = useState<any[]>([]);
    const [allCountryRows, setAllCountryRows] = useState<any[]>([]);
    const [cachedCountryOptions, setCachedCountryOptions] = useState<{ label: string; value: string }[]>(() => {
        try {
            const stored = sessionStorage.getItem("ec_dashboard_countries");
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch { }
        return [];
    });
    const [loading, setLoading] = useState(false);
    const [viewMode, setViewMode] = useState<"globe" | "map" | "list">(
        effectiveMapConfig.defaultViewMode || "map"
    );

    // Sync viewMode if config defaultViewMode changes dynamically in preview
    useEffect(() => {
        if (effectiveMapConfig.defaultViewMode) {
            setViewMode(effectiveMapConfig.defaultViewMode);
        }
    }, [effectiveMapConfig.defaultViewMode]);

    // Interactive Level Toggle: CountryWise vs StateWise
    const [level, setLevel] = useState<"CountryWise" | "StateWise">(
        initialFocusCountry ? "StateWise" : "CountryWise"
    );
    const [activeCountryId, setActiveCountryId] = useState<number | null>(null);
    const [activeCountryName, setActiveCountryName] = useState<string>(initialFocusCountry);
    const [selectedCountryFocus, setSelectedCountryFocus] = useState<string>(initialFocusCountry);
    const [dynamicGeoData, setDynamicGeoData] = useState<any>(null);
    const [geoLoading, setGeoLoading] = useState(false);

    useEffect(() => {
        if (level !== "StateWise") {
            setDynamicGeoData(null);
            return;
        }

        const rawCName = (activeCountryName || "").toUpperCase().replace(/[^A-Z]/g, "");
        const matchedC = allCountryRows.find(
            (r) => (r.CountryName || r.countryName || r.Title || "").toUpperCase().replace(/[^A-Z]/g, "") === rawCName
        );
        const dbC = (matchedC?.CountryCode || matchedC?.countryCode || "").toUpperCase().trim();
        const iso = resolveIsoCountryCode(dbC, activeCountryName);
        if (geoCache.has(iso)) {
            setDynamicGeoData(geoCache.get(iso));
            return;
        }

        const iso3 = ISO2_TO_ISO3[iso] || (iso.length === 3 ? iso : null);
        if (!iso3) {
            setDynamicGeoData(null);
            return;
        }

        setGeoLoading(true);
        fetch(`https://www.geoboundaries.org/api/current/gbOpen/${iso3}/ADM1/`)
            .then((r) => r.json())
            .then((d) => {
                if (d.simplifiedGeometryGeoJSON) {
                    return fetch(d.simplifiedGeometryGeoJSON);
                }
                throw new Error("No simplified geometry");
            })
            .then((r) => r.json())
            .then((geo) => {
                geoCache.set(iso, geo);
                setDynamicGeoData(geo);
            })
            .catch(() => {
                // High-speed CDN fallback for geoBoundaries
                return fetch(`https://cdn.jsdelivr.net/gh/wmgeolab/geoBoundaries@main/releaseData/gbOpen/${iso3}/ADM1/geoBoundaries-${iso3}-ADM1_simplified.geojson`)
                    .then((r) => r.json())
                    .then((geo) => {
                        geoCache.set(iso, geo);
                        setDynamicGeoData(geo);
                    })
                    .catch(() => {
                        setDynamicGeoData(null);
                    });
            })
            .finally(() => {
                setGeoLoading(false);
            });
    }, [level, activeCountryName]);

    let isDark = false;
    try {
        const theme = useTheme();
        isDark = theme.isDark;
    } catch {
        isDark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
    }

    const filterParamsStr = useMemo(() => JSON.stringify(filterParams || {}), [filterParams]);

    const fetchData = useCallback(() => {
        if (!componentId && !controlName) return;
        setLoading(true);

        const effectiveParams: Record<string, any> = { ...(filterParams || {}) };
        effectiveParams.groupBy = level;
        const targetCountryId = activeCountryId;
        if (level === "StateWise") {
            if (targetCountryId) {
                effectiveParams.drilldownCritarea = `CM.CountryMasterId=${targetCountryId}`;
            } else if (activeCountryName) {
                effectiveParams.drilldownCritarea = `CM.CountryName='${activeCountryName}'`;
            }
        }

        if (componentId && componentId > 0) {
            getDashboardWidgetData(componentId, effectiveParams, undefined, true)
                .then((res) => {
                    if (res?.code === 200 && res.data) {
                        const apiRows = extractWidgetRows(res.data);
                        if (apiRows.length > 0) {
                            setRows(apiRows);
                            if (level === "CountryWise") {
                                const extracted = extractCountryOptions(apiRows);
                                if (extracted.length > 1) {
                                    setAllCountryRows(apiRows);
                                    setCachedCountryOptions(extracted);
                                    try {
                                        sessionStorage.setItem("ec_dashboard_countries", JSON.stringify(extracted));
                                    } catch { }
                                    onCountriesLoaded?.(extracted);
                                }
                            }
                        } else {
                            setRows([]);
                        }
                    } else {
                        setRows([]);
                    }
                })
                .catch(() => setRows([]))
                .finally(() => setLoading(false));
        } else {
            setRows([]);
            setLoading(false);
        }
    }, [componentId, filterParamsStr, controlName, level, activeCountryId, activeCountryName, onCountriesLoaded]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const isFetchingCountriesRef = useRef(false);

    // Fetch full Country-level list independently (called on demand/lazily, not on initial load)
    const fetchAllCountries = useCallback(() => {
        if (!componentId || componentId <= 0) {
            isFetchingCountriesRef.current = false;
            return;
        }
        const countryParams: Record<string, any> = { ...(filterParams || {}) };
        countryParams.groupBy = "CountryWise";

        getDashboardWidgetData(componentId, countryParams, undefined, true)
            .then((res) => {
                if (res?.code === 200 && res.data) {
                    const apiRows = extractWidgetRows(res.data);
                    if (apiRows.length > 0) {
                        setAllCountryRows(apiRows);
                        const extracted = extractCountryOptions(apiRows);
                        if (extracted.length > 1) {
                            setCachedCountryOptions(extracted);
                            try {
                                sessionStorage.setItem("ec_dashboard_countries", JSON.stringify(extracted));
                            } catch { }
                            onCountriesLoaded?.(extracted);
                        }
                    }
                }
            })
            .catch(() => { })
            .finally(() => {
                isFetchingCountriesRef.current = false;
            });
    }, [componentId, controlName, filterParamsStr, onCountriesLoaded]);

    const ensureCountryListLoaded = useCallback(() => {
        if (cachedCountryOptions.length <= 1 && allCountryRows.length <= 1 && !isFetchingCountriesRef.current) {
            isFetchingCountriesRef.current = true;
            fetchAllCountries();
        }
    }, [cachedCountryOptions.length, allCountryRows.length, fetchAllCountries]);

    // Check whether current data is State-level
    const isStateLevel = useMemo(() => {
        if (level === "StateWise") return true;
        if (activeCountryId !== null && activeCountryId !== undefined) return true;
        const explicit = rows[0]?.CurrentLevel || rows[0]?.currentLevel || rows[0]?.DataLevel || rows[0]?.dataLevel;
        if (explicit === "StateWise") return true;
        return false;
    }, [level, activeCountryId, rows]);

    // Handle clicking a country marker -> Zoom in and switch to State View
    const handleCountryClickOnMap = useCallback((country: any) => {
        if (effectiveMapConfig.enableDrilldown === false) return;
        const cId = country.CountryMasterId || country.countryMasterId || null;
        const cName = country.CountryName || country.countryName || country.Title || "";
        setActiveCountryId(cId);
        setActiveCountryName(cName);
        setLevel("StateWise");
        setViewMode("map");
    }, [effectiveMapConfig.enableDrilldown]);

    // Handle clicking a state marker -> Navigate to Drilldown for Cities
    const handleDrilldownState = useCallback((row: any) => {
        if (effectiveMapConfig.enableDrilldown === false) return;
        // In component settings/preview mode, do not navigate away from editor
        if (typeof window !== "undefined" && window.location.pathname.includes("/setting/dashboard-setting")) {
            return;
        }

        const targetSp = drilldownStoreProcedure || controlName || "ECSP_SalesMappingByCountry";
        if (componentId && targetSp) {
            const nextParams = new URLSearchParams();
            nextParams.append("componentId", String(componentId));
            nextParams.append("drilldownStoreProcedure", targetSp);
            const stateName = row.StateName || row.stateName || row.Title || "State";
            nextParams.append("title", `${title || "Sales Mapping"} - ${stateName}`);
            nextParams.append("componentTitle", title || "");
            if (formId) nextParams.append("formId", String(formId));

            nextParams.set("groupBy", "CityWise");
            const rowDrill = row.drilldownCritarea || row.DrilldownCritarea;
            if (rowDrill) {
                nextParams.set("drilldownCritarea", String(rowDrill));
            } else if (row.StateMasterId || row.stateMasterId) {
                nextParams.set("drilldownCritarea", `SM.StateMasterId=${row.StateMasterId || row.stateMasterId}`);
            }

            navigate(`/dashboard/drilldown?${nextParams.toString()}`);
        }
    }, [effectiveMapConfig.enableDrilldown, drilldownStoreProcedure, controlName, componentId, title, formId, navigate]);

    // Initialize Leaflet Map (Supports Scroll Zoom, Double-Click Zoom, Pinch Zoom & Pan)
    useEffect(() => {
        if (!mapContainerRef.current) return;

        if (!mapInstanceRef.current) {
            const initialIso = initialFocusCountry ? resolveIsoCountryCode("", initialFocusCountry) : "";
            const initialFocusCfg = (initialIso && COUNTRY_FOCUS_CONFIG[initialIso]) ||
                (initialFocusCountry && initialFocusCountry.toUpperCase() === "INDIA" ? COUNTRY_FOCUS_CONFIG.IN : null);
            const initialCoords: [number, number] = initialFocusCfg?.center ||
                (initialIso && COUNTRY_COORDINATES[initialIso]) ||
                (initialFocusCountry ? (getCountryFocusCoords(initialFocusCountry, initialIso) || [20, 0]) : (isStateLevel ? [22.8, 79.5] : [20, 0]));
            const initialZoomLevel = initialFocusCfg?.zoom || (initialFocusCountry ? 4.5 : (isStateLevel ? 4.6 : 2));

            const map = L.map(mapContainerRef.current, {
                center: initialCoords,
                zoom: initialZoomLevel,
                minZoom: 1.5,
                maxZoom: 18,
                zoomSnap: 0.1,
                zoomDelta: 0.5,
                maxBounds: [
                    [-85, -180],
                    [85, 180]
                ],
                maxBoundsViscosity: 0.8,
                scrollWheelZoom: true,
                zoomControl: true,
                doubleClickZoom: true,
                dragging: true,
            });

            if (initialFocusCountry) {
                focusMapOnCountry(map, initialFocusCountry, initialIso);
            }

            const getTileUrl = (layerKey?: string, dark?: boolean) => {
                if (layerKey === "dark" || (dark && layerKey !== "street" && layerKey !== "light" && layerKey !== "osm")) {
                    return "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
                }
                if (layerKey === "light") {
                    return "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
                }
                if (layerKey === "osm") {
                    return "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
                }
                return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
            };

            const tileLayer = L.tileLayer(getTileUrl(effectiveMapConfig.mapTileLayer, isDark), {
                attribution: '&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, METI, TomTom',
                maxZoom: 19,
                noWrap: true,
                bounds: [
                    [-85, -180],
                    [85, 180]
                ],
            }).addTo(map);
            tileLayerRef.current = tileLayer;

            const markersGroup = L.layerGroup().addTo(map);
            markersGroupRef.current = markersGroup;
            mapInstanceRef.current = map;
        }

        return () => {
            if (mapInstanceRef.current) {
                mapInstanceRef.current.remove();
                mapInstanceRef.current = null;
                markersGroupRef.current = null;
                tileLayerRef.current = null;
            }
        };
    }, [isDark]);

    // Update tile layer dynamically when theme or mapTileLayer setting changes
    useEffect(() => {
        const map = mapInstanceRef.current;
        if (!map) return;

        const layerKey = effectiveMapConfig.mapTileLayer;
        let url = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}";
        let attr = '&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Source: Esri, DeLorme, NAVTEQ, USGS';

        if (layerKey === "dark" || (isDark && layerKey !== "street" && layerKey !== "light" && layerKey !== "osm")) {
            url = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}";
            attr = '&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Dark Canvas';
        } else if (layerKey === "light") {
            url = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}";
            attr = '&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Light Canvas';
        } else if (layerKey === "osm") {
            url = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
            attr = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
        }

        if (tileLayerRef.current) {
            tileLayerRef.current.remove();
        }

        const newTileLayer = L.tileLayer(url, {
            attribution: attr,
            maxZoom: 19,
            noWrap: true,
            bounds: [
                [-85, -180],
                [85, 180]
            ],
        }).addTo(map);

        if (typeof newTileLayer.bringToBack === "function") {
            newTileLayer.bringToBack();
        }
        tileLayerRef.current = newTileLayer;
    }, [effectiveMapConfig.mapTileLayer, isDark]);

    // Update Map Markers & Center when Rows or Level change
    useEffect(() => {
        const map = mapInstanceRef.current;
        const markersGroup = markersGroupRef.current;
        if (!map || !markersGroup) return;

        markersGroup.clearLayers();

        if (isStateLevel) {
            // Ensure container size is fresh for accurate bounding box calculation
            map.invalidateSize();

            // Map rows by normalized state name for instant O(1) lookup
            const rowMap = new Map<string, any>();
            rows.forEach((r) => {
                const sName = (r.StateName || r.stateName || "").toUpperCase().replace(/[^A-Z]/g, "");
                if (sName) rowMap.set(sName, r);
            });

            const rawCName = (activeCountryName || "").toUpperCase().replace(/[^A-Z]/g, "");
            const matchedC = allCountryRows.find(
                (r) => (r.CountryName || r.countryName || r.Title || "").toUpperCase().replace(/[^A-Z]/g, "") === rawCName
            );
            const dbC = (matchedC?.CountryCode || matchedC?.countryCode || "").toUpperCase().trim();
            const iso = resolveIsoCountryCode(dbC, activeCountryName);
            const isAustralia = iso === "AU" || rawCName.includes("AUSTRALIA");
            const isUSA = iso === "US" || rawCName.includes("UNITEDSTATES") || rawCName.includes("USA");
            const isUK = iso === "GB" || rawCName.includes("UNITEDKINGDOM") || rawCName.includes("UK");
            const isIndia = iso === "IN" || rawCName.includes("INDIA");
            let currentCountryGeoData: any = geoCache.get(iso) || dynamicGeoData;

            const focusConfig = (iso && COUNTRY_FOCUS_CONFIG[iso]) || (isIndia ? COUNTRY_FOCUS_CONFIG.IN : null);

            if (isAustralia) {
                if (!currentCountryGeoData) currentCountryGeoData = australiaGeoData;
            } else if (isUSA) {
                if (!currentCountryGeoData) currentCountryGeoData = usStatesGeoData;
            } else if (isUK) {
                if (!currentCountryGeoData) currentCountryGeoData = ukRegionsGeoData;
            } else if (isIndia) {
                if (!currentCountryGeoData) currentCountryGeoData = indiaGeoData;
            }

            // Map to store dynamically calculated centroids from GeoJSON polygon boundaries
            const stateCentroidMap = new Map<string, [number, number]>();

            // Create Leaflet GeoJSON layer - only color states that have data!
            if (currentCountryGeoData) {
                const geoLayer = L.geoJSON(currentCountryGeoData as any, {
                    style: (feature: any) => {
                        const rawPropName = getFeatureStateName(feature?.properties);
                        const matched = matchStateRow(rawPropName, rowMap);

                        // Requirement 1: Only states with data get color fill; others remain uncolored/transparent
                        if (!matched) {
                            return {
                                fillColor: isDark ? "#1e293b" : "#f1f5f9",
                                weight: 0.8,
                                opacity: 0.35,
                                color: isDark ? "#334155" : "#cbd5e1",
                                fillOpacity: 0.05,
                            };
                        }

                        const displayName = rawPropName || matched?.StateName || "State";
                        const fillColor = getStateDistinctColor(displayName);

                        return {
                            fillColor: fillColor,
                            weight: 1.2,
                            opacity: 0.9,
                            color: isDark ? "#1e293b" : "#ffffff",
                            fillOpacity: isDark ? 0.35 : 0.28,
                        };
                    },
                    onEachFeature: (feature: any, layer: any) => {
                        const rawPropName = getFeatureStateName(feature?.properties);
                        const matched = matchStateRow(rawPropName, rowMap);

                        const stKey = rawPropName.toUpperCase().replace(/[^A-Z]/g, "");
                        if (stKey && typeof layer.getBounds === "function") {
                            try {
                                const center = layer.getBounds().getCenter();
                                if (center && !isNaN(center.lat) && !isNaN(center.lng)) {
                                    stateCentroidMap.set(stKey, [center.lat, center.lng]);
                                }
                            } catch {
                                // ignore
                            }
                        }

                        if (!matched) {
                            return;
                        }

                        if (effectiveMapConfig.showTooltips !== false) {
                            const customTooltip = getRowCustomTooltip(matched);
                            if (customTooltip !== null) {
                                layer.bindTooltip(
                                    `<div style="font-family: inherit; font-size: 11.5px; padding: 4px; line-height: 1.45;">${customTooltip}</div>`,
                                    { sticky: true, direction: "top" }
                                );
                            }
                        }

                        layer.on({
                            mouseover: (e: any) => {
                                const target = e.target;
                                target.setStyle({
                                    weight: 2,
                                    color: isDark ? "#ffffff" : "#4f46e5",
                                    fillOpacity: 0.95,
                                });
                                if (target._path?.blur) {
                                    target._path.blur();
                                }
                                if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) {
                                    target.bringToFront();
                                }
                            },
                            mouseout: (e: any) => {
                                geoLayer.resetStyle(e.target);
                            },
                            click: (e: any) => {
                                if (e?.originalEvent?.target?.blur) {
                                    e.originalEvent.target.blur();
                                }
                                handleDrilldownState(matched);
                            },
                        });
                    },
                });

                markersGroup.addLayer(geoLayer);

                // Full Focus fitting: Use curated country focus bounds if available (excludes distant outliers like Andaman or Alaska that cause extreme zoom-out)
                const targetBounds = focusConfig?.bounds
                    ? L.latLngBounds(focusConfig.bounds)
                    : (geoLayer.getBounds().isValid() ? geoLayer.getBounds() : null);

                if (targetBounds && targetBounds.isValid()) {
                    try {
                        map.fitBounds(targetBounds, { padding: [4, 4], maxZoom: 6.5, animate: false });
                    } catch {
                        focusMapOnCountry(map, activeCountryName, iso);
                    }
                } else {
                    focusMapOnCountry(map, activeCountryName, iso);
                }
            } else {
                focusMapOnCountry(map, activeCountryName, iso);
            }

            // Deduplicate and aggregate duplicate state rows so badges never overlap!
            const stateBadgeMap = new Map<string, any>();
            rows.forEach((state) => {
                const sName = state.StateName || state.stateName || "";
                const cleanKey = sName.toUpperCase().replace(/[^A-Z]/g, "");
                if (!cleanKey) return;

                if (!stateBadgeMap.has(cleanKey)) {
                    stateBadgeMap.set(cleanKey, { ...state, _sName: sName, _cleanKey: cleanKey });
                } else {
                    const existing = stateBadgeMap.get(cleanKey);
                    for (const [k, v] of Object.entries(state)) {
                        if (typeof v === "number" && !k.toLowerCase().includes("id") && !k.toLowerCase().includes("level") && !k.toLowerCase().includes("enable")) {
                            existing[k] = (existing[k] || 0) + v;
                        }
                    }
                }
            });

            // Place unique, clean state labels with STATE NAME ON UPPER SIDE and city badge below
            stateBadgeMap.forEach((state, cleanKey) => {
                const sName = state._sName || state.StateName || state.stateName || "";
                let coords = stateCentroidMap.get(cleanKey) || getStateCoordinates(sName);

                if (!coords) {
                    for (const [cKey, cCoords] of stateCentroidMap.entries()) {
                        if (cleanKey.includes(cKey) || cKey.includes(cleanKey)) {
                            coords = cCoords;
                            break;
                        }
                    }
                }

                if (!coords) return;

                const cityCount = state.CityCount ?? state.cityCount ?? 0;
                const stateColor = getStateDistinctColor(sName);
                const stateMetrics = getRowMetrics(state);
                const primaryMetric = stateMetrics.find((m) => m.key.toLowerCase().includes("city")) || stateMetrics[0];
                const badgeText = primaryMetric ? `${primaryMetric.icon} ${primaryMetric.formatted}` : `🏢 ${cityCount} Cities`;

                const showName = effectiveMapConfig.showStateNames !== false;
                const showBadge = effectiveMapConfig.showStateBadges !== false;
                if (!showName && !showBadge) return;

                const nameDiv = showName ? `
                    <div style="
                        font-size: 11px;
                        font-weight: 800;
                        color: ${isDark ? "#ffffff" : "#0f172a"};
                        text-shadow: ${isDark
                        ? "0 0 4px #000000, 0 1px 4px #000000, 0 0 8px rgba(0,0,0,0.9)"
                        : "0 0 3px #ffffff, 0 1px 3px #ffffff, 0 0 6px #ffffff, 0 0 10px rgba(255,255,255,0.95)"};
                        white-space: nowrap;
                        line-height: 1.1;
                        margin-bottom: 2px;
                        letter-spacing: -0.2px;
                    ">
                        ${sName}
                    </div>` : "";

                const badgeDiv = showBadge ? `
                    <div style="
                        background: ${isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)"};
                        color: ${stateColor};
                        border: 1.5px solid ${stateColor};
                        border-radius: 9999px;
                        padding: 0px 6px;
                        font-size: 9.5px;
                        font-weight: 700;
                        line-height: 15px;
                        white-space: nowrap;
                        box-shadow: 0 1px 4px rgba(0,0,0,0.25);
                        display: flex;
                        align-items: center;
                        gap: 3px;
                    ">
                        <span>${badgeText}</span>
                    </div>` : "";

                const isDrilldownActive = effectiveMapConfig.enableDrilldown !== false;
                const labelHtml = `
                    <div style="
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        cursor: ${isDrilldownActive ? "pointer" : "default"};
                        user-select: none;
                        pointer-events: auto;
                        text-align: center;
                    ">
                        ${nameDiv}
                        ${badgeDiv}
                    </div>
                `;

                const icon = L.divIcon({
                    html: labelHtml,
                    className: "state-marker-label",
                    iconSize: [110, 36],
                    iconAnchor: [55, 18],
                });

                const badgeMarker = L.marker(coords, { icon: icon });
                if (isDrilldownActive) {
                    badgeMarker.on("click", () => handleDrilldownState(state));
                }
                if (effectiveMapConfig.showTooltips !== false) {
                    const customTooltip = getRowCustomTooltip(state);
                    if (customTooltip !== null) {
                        badgeMarker.bindTooltip(
                            `<div style="font-family: inherit; font-size: 11.5px; padding: 4px; line-height: 1.45;">${customTooltip}</div>`,
                            { direction: "top", offset: [0, -18] }
                        );
                    }
                }
                markersGroup.addLayer(badgeMarker);
            });
        } else {
            // UNIFIED HYBRID VIEW: DIRECTLY RENDER STATES FOR COUNTRIES THAT HAVE STATES,
            // AND RENDER COUNTRY POLYGONS FOR COUNTRIES THAT DO NOT HAVE STATE BREAKDOWN!
            safeFlyTo(map, [20, 0], 2, { duration: 1 });

            // 1. Separate state rows and country rows (case-insensitive for EntityType/stateName)
            const isStateItem = (item: any): boolean => {
                const ent = String(item.EntityType || item.entityType || "").toUpperCase();
                if (ent === "STATE") return true;
                if (ent === "COUNTRY") return false;
                const sName = item.StateName || item.stateName;
                const sId = item.StateMasterId || item.stateMasterId;
                return Boolean(sName && sId);
            };

            const stateRows: any[] = [];
            const countryRows: any[] = [];

            rows.forEach((r) => {
                if (isStateItem(r)) {
                    stateRows.push(r);
                } else {
                    countryRows.push(r);
                }
            });

            // Set of countries that have state-level data
            const countriesWithStatesSet = new Set<string>();
            const stateLookupMap = new Map<string, any>();

            stateRows.forEach((s) => {
                const rawCName = (s.CountryName || s.countryName || "").toUpperCase().trim();
                const rawCCode = (s.CountryCode || s.countryCode || "").toUpperCase().trim();
                const iso = resolveIsoCountryCode(rawCCode, rawCName);
                if (iso) countriesWithStatesSet.add(iso);
                const cleanC = rawCName.replace(/[^A-Z]/g, "");
                if (cleanC) countriesWithStatesSet.add(cleanC);

                const sName = (s.StateName || s.stateName || s.Title || "").toUpperCase().trim();
                const cleanS = sName.replace(/[^A-Z]/g, "");
                if (cleanS) stateLookupMap.set(cleanS, s);
                if (s.StateCode) stateLookupMap.set(String(s.StateCode).toUpperCase().trim(), s);
                if (s.stateCode) stateLookupMap.set(String(s.stateCode).toUpperCase().trim(), s);
            });

            // Build dynamic country lookup map by ISO, short code, and names (for countries without states)
            const countryMap = new Map<string, any>();
            const setCountryMapEntry = (key: string, r: any) => {
                if (!key) return;
                const existing = countryMap.get(key);
                if (!existing) {
                    countryMap.set(key, r);
                    return;
                }
                const existingCount = existing.StateCount ?? existing.stateCount ?? existing.CityCount ?? existing.cityCount ?? existing.OrderCount ?? 0;
                const newCount = r.StateCount ?? r.stateCount ?? r.CityCount ?? r.cityCount ?? r.OrderCount ?? 0;
                const rClean = (r.CountryName || r.countryName || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
                const existingClean = (existing.CountryName || existing.countryName || "").toUpperCase().replace(/[^A-Z0-9]/g, "");

                // Strict canonical India protection:
                if (key === "IN" || key === "IND" || key === "INDIA") {
                    if (existingClean === "INDIA" && rClean !== "INDIA") return;
                    if (rClean === "INDIA" && existingClean !== "INDIA") {
                        countryMap.set(key, r);
                        return;
                    }
                }

                // Strict canonical USA protection:
                if (key === "US" || key === "USA" || key === "UNITEDSTATES") {
                    if ((existingClean === "USA" || existingClean === "UNITEDSTATES") && rClean !== "USA" && rClean !== "UNITEDSTATES") return;
                    if ((rClean === "USA" || rClean === "UNITEDSTATES") && existingClean !== "USA" && existingClean !== "UNITEDSTATES") {
                        countryMap.set(key, r);
                        return;
                    }
                }

                if (newCount > existingCount) {
                    countryMap.set(key, r);
                }
            };

            countryRows.forEach((r) => {
                const rawCode = (r.CountryCode || r.countryCode || "").toUpperCase().trim();
                const rawName = (r.CountryName || r.countryName || r.Title || "").toUpperCase().trim();
                const iso = resolveIsoCountryCode(rawCode, rawName);
                if (iso) setCountryMapEntry(iso, r);
                if (rawCode) setCountryMapEntry(rawCode, r);
                const clean = rawName.replace(/[^A-Z]/g, "");
                if (clean) setCountryMapEntry(clean, r);

                // Common variations so every country matches
                if (clean === "UNITEDSTATES" || clean === "USA") {
                    setCountryMapEntry("US", r);
                    setCountryMapEntry("USA", r);
                    setCountryMapEntry("UNITEDSTATES", r);
                    setCountryMapEntry("UNITEDSTATESOFAMERICA", r);
                }
                if (clean === "UNITEDKINGDOM" || clean === "UK") {
                    setCountryMapEntry("GB", r);
                    setCountryMapEntry("UK", r);
                    setCountryMapEntry("GBR", r);
                    setCountryMapEntry("UNITEDKINGDOM", r);
                }
                if (clean === "AUSTRALIA" || clean === "AU") {
                    setCountryMapEntry("AU", r);
                    setCountryMapEntry("AUS", r);
                    setCountryMapEntry("AUSTRALIA", r);
                }
                if (clean === "INDIA" || clean === "IN" || clean === "REPUBLICOFINDIA") {
                    setCountryMapEntry("IN", r);
                    setCountryMapEntry("IND", r);
                    setCountryMapEntry("INDIA", r);
                }
            });

            const getCountryColor = (name: string, iso: string): string => {
                const cleanIso = (iso || "").toUpperCase();
                const cleanName = (name || "").toUpperCase();
                if (cleanIso === "IN" || cleanName.includes("INDIA")) return "#6366f1"; // Indigo
                if (cleanIso === "AU" || cleanName.includes("AUSTRALIA")) return "#f97316"; // Orange
                if (cleanIso === "US" || cleanName.includes("UNITED STATES") || cleanName.includes("USA")) return "#10b981"; // Emerald
                if (cleanIso === "NP" || cleanName.includes("NEPAL")) return "#06b6d4"; // Cyan
                if (cleanIso === "GB" || cleanName.includes("UNITED KINGDOM") || cleanName.includes("UK")) return "#8b5cf6"; // Purple
                if (cleanIso === "CN" || cleanName.includes("CHINA")) return "#ec4899"; // Rose
                if (cleanIso === "JP" || cleanName.includes("JAPAN")) return "#ef4444"; // Red
                if (cleanIso === "CA" || cleanName.includes("CANADA")) return "#f59e0b"; // Amber
                if (cleanIso === "BR" || cleanName.includes("BRAZIL")) return "#22c55e"; // Green
                if (cleanIso === "DE" || cleanName.includes("GERMANY")) return "#eab308"; // Gold
                return getStateDistinctColor(cleanName || cleanIso);
            };

            // Full World Countries GeoJSON layer:
            // For countries with states: keep interior transparent so states show through!
            // For countries without states: render full pastel choropleth!
            const countryGeoLayer = L.geoJSON(worldGeoData as any, {
                style: (feature: any) => {
                    const p = feature?.properties || {};
                    const iso2 = (p.iso_a2 || "").toUpperCase().trim();
                    const iso3 = (p.iso_a3 || p.adm0_a3 || "").toUpperCase().trim();
                    const rawName = p.name || p.admin || p.name_long || "";
                    const name = rawName.toUpperCase().replace(/[^A-Z]/g, "");

                    const hasStates = countriesWithStatesSet.has(iso2) ||
                        countriesWithStatesSet.has(iso3) ||
                        countriesWithStatesSet.has(name);

                    if (hasStates) {
                        return {
                            fillColor: "transparent",
                            weight: 1.2,
                            opacity: 0.8,
                            color: isDark ? "#475569" : "#94a3b8",
                            fillOpacity: 0,
                        };
                    }

                    const matched = countryMap.get(iso2) || countryMap.get(iso3) || countryMap.get(name);

                    if (!matched) {
                        return {
                            fillColor: isDark ? "#1e293b" : "#f1f5f9",
                            weight: 0.6,
                            opacity: 0.35,
                            color: isDark ? "#334155" : "#cbd5e1",
                            fillOpacity: 0.05,
                        };
                    }

                    const cColor = matched.Color || matched.color || getCountryColor(p.name, iso2);

                    return {
                        fillColor: cColor,
                        weight: 1.1,
                        opacity: 0.9,
                        color: isDark ? "#334155" : "#cbd5e1",
                        fillOpacity: isDark ? 0.32 : 0.22,
                    };
                },
                onEachFeature: (feature: any, layer: any) => {
                    const p = feature?.properties || {};
                    const iso2 = (p.iso_a2 || "").toUpperCase().trim();
                    const iso3 = (p.iso_a3 || p.adm0_a3 || "").toUpperCase().trim();
                    const rawName = p.name || p.admin || "Country";
                    const name = rawName.toUpperCase().replace(/[^A-Z]/g, "");

                    const hasStates = countriesWithStatesSet.has(iso2) ||
                        countriesWithStatesSet.has(iso3) ||
                        countriesWithStatesSet.has(name);

                    if (hasStates) {
                        // Countries with states will have their individual state tooltips
                        return;
                    }

                    const matched = countryMap.get(iso2) || countryMap.get(iso3) || countryMap.get(name);
                    if (!matched) return;

                    const displayName = matched.CountryName || matched.countryName || rawName;
                    const cColor = matched.Color || matched.color || getCountryColor(rawName, iso2);
                    const countryMetrics = getRowMetrics(matched);
                    const stateCount = matched.StateCount ?? matched.stateCount ?? 0;

                    const metricsHtml = countryMetrics.length > 0
                        ? countryMetrics.map(m => `
                            <div style="margin-top: 3px; font-size: 11px; display: flex; align-items: center; justify-content: space-between; gap: 8px;">
                                <span style="color: ${isDark ? '#94a3b8' : '#64748b'};">${m.icon} ${m.label}:</span>
                                <span style="font-weight: 700; color: ${m.isCurrency ? '#10b981' : '#6366f1'};">${m.formatted}</span>
                            </div>
                        `).join("")
                        : `<div style="margin-top: 4px; color: #8b5cf6; font-weight: 600;">📍 ${stateCount} States</div>`;

                    const isDrilldownActive = effectiveMapConfig.enableDrilldown !== false;
                    const popupBtnId = `btn-country-${matched.CountryMasterId || iso2}`;
                    const popupHtml = `
                        <div style="font-family: inherit; font-size: 12px; padding: 2px; min-width: 140px;">
                            <div style="font-weight: 700; font-size: 13px; color: ${cColor}; border-bottom: 1px solid ${isDark ? '#334155' : '#e2e8f0'}; padding-bottom: 3px; margin-bottom: 4px;">
                                🌍 ${displayName}
                            </div>
                            ${metricsHtml}
                            ${isDrilldownActive ? `
                            <button id="${popupBtnId}" type="button" style="margin-top: 8px; width: 100%; padding: 5px 8px; background: ${cColor}; color: #ffffff; border: none; border-radius: 6px; font-size: 11px; font-weight: 600; cursor: pointer;">
                                📍 Explore
                            </button>` : ""}
                        </div>
                    `;

                    if (isDrilldownActive || effectiveMapConfig.showTooltips === false) {
                        layer.bindPopup(popupHtml);
                    }
                    const primaryM = countryMetrics[0];
                    const tooltipText = primaryM ? `<b>${displayName}</b>: ${primaryM.label} ${primaryM.formatted}` : `<b>${displayName}</b>: ${stateCount} States`;
                    if (effectiveMapConfig.showTooltips !== false) {
                        layer.bindTooltip(tooltipText, { sticky: true, direction: "top" });
                    }

                    layer.on({
                        mouseover: (e: any) => {
                            const target = e.target;
                            target.setStyle({
                                weight: 1.8,
                                color: isDark ? "#ffffff" : "#4f46e5",
                                fillOpacity: isDark ? 0.70 : 0.60,
                            });
                            if (target._path?.blur) target._path.blur();
                            if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) target.bringToFront();
                        },
                        mouseout: (e: any) => {
                            countryGeoLayer.resetStyle(e.target);
                        },
                        click: (e: any) => {
                            if (e?.originalEvent?.target?.blur) e.originalEvent.target.blur();
                            if (isDrilldownActive) {
                                handleCountryClickOnMap(matched);
                            }
                        },
                    });
                },
            });

            markersGroup.addLayer(countryGeoLayer);

            // 2. EMBEDDED STATE LAYERS FOR COUNTRIES THAT HAVE STATES (India, USA, Australia, UK)
            const embeddedStateConfigs: { geoData: any; countryName: string; iso: string }[] = [];

            if (countriesWithStatesSet.has("IN") || countriesWithStatesSet.has("INDIA")) {
                embeddedStateConfigs.push({ geoData: indiaGeoData, countryName: "India", iso: "IN" });
            }
            if (countriesWithStatesSet.has("US") || countriesWithStatesSet.has("USA") || countriesWithStatesSet.has("UNITEDSTATES")) {
                embeddedStateConfigs.push({ geoData: usStatesGeoData, countryName: "United States", iso: "US" });
            }
            if (countriesWithStatesSet.has("AU") || countriesWithStatesSet.has("AUSTRALIA")) {
                embeddedStateConfigs.push({ geoData: australiaGeoData, countryName: "Australia", iso: "AU" });
            }
            if (countriesWithStatesSet.has("GB") || countriesWithStatesSet.has("UNITEDKINGDOM") || countriesWithStatesSet.has("UK")) {
                embeddedStateConfigs.push({ geoData: ukRegionsGeoData, countryName: "United Kingdom", iso: "GB" });
            }

            embeddedStateConfigs.forEach(({ geoData, countryName, iso }) => {
                const embeddedCentroidMap = new Map<string, [number, number]>();

                const stateLayer = L.geoJSON(geoData as any, {
                    style: (feature: any) => {
                        const displayName = getFeatureStateName(feature?.properties);
                        const matched = matchStateRow(displayName, stateLookupMap);
                        const stateColor = getStateDistinctColor(displayName);

                        if (!matched) {
                            return {
                                fillColor: isDark ? "#334155" : "#e2e8f0",
                                weight: 0.8,
                                opacity: 0.6,
                                color: isDark ? "#475569" : "#cbd5e1",
                                fillOpacity: 0.2,
                            };
                        }

                        return {
                            fillColor: stateColor,
                            weight: 1.1,
                            opacity: 0.9,
                            color: isDark ? "#334155" : "#cbd5e1",
                            fillOpacity: isDark ? 0.45 : 0.35,
                        };
                    },
                    onEachFeature: (feature: any, layer: any) => {
                        const displayName = getFeatureStateName(feature?.properties);
                        const matched = matchStateRow(displayName, stateLookupMap);
                        const stKey = displayName.toUpperCase().replace(/[^A-Z]/g, "");

                        if (stKey && typeof layer.getBounds === "function") {
                            try {
                                const center = layer.getBounds().getCenter();
                                if (center && !isNaN(center.lat) && !isNaN(center.lng)) {
                                    embeddedCentroidMap.set(stKey, [center.lat, center.lng]);
                                }
                            } catch {
                                // ignore
                            }
                        }

                        if (!matched) return;

                        if (effectiveMapConfig.showTooltips !== false) {
                            const customTooltip = getRowCustomTooltip(matched);
                            if (customTooltip !== null) {
                                layer.bindTooltip(
                                    `<div style="font-family: inherit; font-size: 11.5px; padding: 4px; line-height: 1.45;">${customTooltip}</div>`,
                                    { sticky: true, direction: "top" }
                                );
                            }
                        }

                        layer.on({
                            mouseover: (e: any) => {
                                const target = e.target;
                                target.setStyle({
                                    weight: 2,
                                    color: isDark ? "#ffffff" : "#4f46e5",
                                    fillOpacity: 0.85,
                                });
                                if (target._path?.blur) target._path.blur();
                                if (!L.Browser.ie && !L.Browser.opera && !L.Browser.edge) target.bringToFront();
                            },
                            mouseout: (e: any) => {
                                stateLayer.resetStyle(e.target);
                            },
                            click: (e: any) => {
                                if (e?.originalEvent?.target?.blur) e.originalEvent.target.blur();
                                handleDrilldownState(matched);
                            },
                        });
                    },
                });

                markersGroup.addLayer(stateLayer);

                // Add state badge markers for states of this country
                stateRows
                    .filter((s) => {
                        const cName = (s.CountryName || s.countryName || "").toUpperCase();
                        const cCode = (s.CountryCode || s.countryCode || "").toUpperCase();
                        return cName.includes(countryName.toUpperCase()) || cCode === iso;
                    })
                    .forEach((state) => {
                        const sName = state.StateName || state.stateName || state.Title || "";
                        const cleanKey = sName.toUpperCase().replace(/[^A-Z]/g, "");
                        let coords = embeddedCentroidMap.get(cleanKey) || getStateCoordinates(sName);

                        if (!coords) {
                            for (const [cKey, cCoords] of embeddedCentroidMap.entries()) {
                                if (cleanKey.includes(cKey) || cKey.includes(cleanKey)) {
                                    coords = cCoords;
                                    break;
                                }
                            }
                        }

                        if (!coords) return;

                        const cityCount = state.CityCount ?? state.cityCount ?? 0;
                        const stateColor = getStateDistinctColor(sName);
                        const stateMetrics = getRowMetrics(state);
                        const primaryMetric = stateMetrics.find((m) => m.key.toLowerCase().includes("city")) || stateMetrics[0];
                        const badgeText = primaryMetric ? `${primaryMetric.icon} ${primaryMetric.formatted}` : `🏢 ${cityCount} Cities`;

                        const showName = effectiveMapConfig.showStateNames !== false;
                        const showBadge = effectiveMapConfig.showStateBadges !== false;
                        if (!showName && !showBadge) return;

                        const nameDiv = showName ? `
                            <div style="
                                font-size: 10.5px;
                                font-weight: 800;
                                color: ${isDark ? "#ffffff" : "#0f172a"};
                                text-shadow: ${isDark
                                ? "0 0 3px #000, 0 1px 3px #000"
                                : "0 0 3px #fff, 0 1px 3px #fff, 0 0 6px #fff"};
                                white-space: nowrap;
                                line-height: 1.1;
                                margin-bottom: 1.5px;
                            ">
                                ${sName}
                            </div>` : "";

                        const badgeDiv = showBadge ? `
                            <div style="
                                background: ${stateColor};
                                color: #ffffff;
                                border-radius: 9999px;
                                padding: 1px 6px;
                                font-size: 9px;
                                font-weight: 700;
                                line-height: 14px;
                                white-space: nowrap;
                                box-shadow: 0 1px 4px rgba(0,0,0,0.3);
                                display: inline-flex;
                                align-items: center;
                                gap: 3px;
                            ">
                                ${badgeText}
                            </div>` : "";

                        const isDrilldownActive = effectiveMapConfig.enableDrilldown !== false;
                        const labelHtml = `
                            <div style="
                                display: flex;
                                flex-direction: column;
                                align-items: center;
                                justify-content: center;
                                cursor: ${isDrilldownActive ? "pointer" : "default"};
                                user-select: none;
                                pointer-events: auto;
                                text-align: center;
                            ">
                                ${nameDiv}
                                ${badgeDiv}
                            </div>
                        `;

                        const icon = L.divIcon({
                            html: labelHtml,
                            className: "state-marker-label",
                            iconSize: [96, 30],
                            iconAnchor: [48, 15],
                        });

                        const badgeMarker = L.marker(coords, { icon });
                        if (isDrilldownActive) {
                            badgeMarker.on("click", () => handleDrilldownState(state));
                        }
                        if (effectiveMapConfig.showTooltips !== false) {
                            const customTooltip = getRowCustomTooltip(state);
                            if (customTooltip !== null) {
                                badgeMarker.bindTooltip(
                                    `<div style="font-family: inherit; font-size: 11.5px; padding: 4px; line-height: 1.45;">${customTooltip}</div>`,
                                    { direction: "top", offset: [0, -15] }
                                );
                            }
                        }
                        markersGroup.addLayer(badgeMarker);
                    });
            });

            // 3. BADGES FOR COUNTRIES WITHOUT STATE DATA
            const countryBadgeMap = new Map<string, any>();
            countryRows.forEach((country) => {
                const rawCode = country.CountryCode || country.countryCode || "";
                const rawName = country.CountryName || country.countryName || country.Title || "";
                const iso = resolveIsoCountryCode(rawCode, rawName);
                if (!iso) return;
                // Never place a country badge on countries where states are already showing!
                if (countriesWithStatesSet.has(iso)) return;

                if (!countryBadgeMap.has(iso)) {
                    countryBadgeMap.set(iso, { ...country, _iso: iso, _rawName: rawName });
                } else {
                    const existing = countryBadgeMap.get(iso);
                    for (const [k, v] of Object.entries(country)) {
                        if (typeof v === "number" && !k.toLowerCase().includes("id") && !k.toLowerCase().includes("level") && !k.toLowerCase().includes("enable")) {
                            existing[k] = (existing[k] || 0) + v;
                        }
                    }
                }
            });

            // Prevent badge collision / clutter for countries without states
            const sortedCountries = Array.from(countryBadgeMap.values()).sort((a, b) => {
                const aVal = a.OrderCount ?? a.TotalRevenue ?? a.CustomerCount ?? 0;
                const bVal = b.OrderCount ?? b.TotalRevenue ?? b.CustomerCount ?? 0;
                return bVal - aVal;
            });

            const placedCoords: [number, number][] = [];
            const topBadgeCountries: any[] = [];

            for (const country of sortedCountries) {
                const iso = country._iso;
                const coords = COUNTRY_COORDINATES[iso];
                if (!coords) continue;

                const isTooClose = placedCoords.some(([plat, plng]) => {
                    const dLat = Math.abs(plat - coords[0]);
                    const dLng = Math.abs(plng - coords[1]);
                    return dLat < 6.5 && dLng < 9.5;
                });

                if (!isTooClose || topBadgeCountries.length < 5) {
                    placedCoords.push(coords);
                    topBadgeCountries.push(country);
                }

                if (topBadgeCountries.length >= 16) break;
            }

            topBadgeCountries.forEach((country) => {
                const iso = country._iso;
                const coords = COUNTRY_COORDINATES[iso];
                if (!coords) return;
                const rawName = country._rawName || country.CountryName || country.countryName || iso;

                const countryMetrics = getRowMetrics(country);
                const primaryMetric = countryMetrics[0];
                const badgeText = primaryMetric
                    ? `${primaryMetric.icon} ${primaryMetric.formatted}`
                    : `📍 ${country.StateCount ?? 0} States`;

                const cColor = country.Color || country.color || getCountryColor(rawName, iso);

                const showName = effectiveMapConfig.showStateNames !== false;
                const showBadge = effectiveMapConfig.showStateBadges !== false;
                if (!showName && !showBadge) return;

                const nameDiv = showName ? `
                    <div style="
                        font-size: 11px;
                        font-weight: 800;
                        color: ${isDark ? "#ffffff" : "#0f172a"};
                        text-shadow: ${isDark
                        ? "0 0 4px #000000, 0 1px 4px #000000, 0 0 8px rgba(0,0,0,0.9)"
                        : "0 0 3px #ffffff, 0 1px 3px #ffffff, 0 0 6px #ffffff, 0 0 10px rgba(255,255,255,0.95)"};
                        white-space: nowrap;
                        line-height: 1.1;
                        margin-bottom: 2px;
                    ">
                        ${rawName || iso}
                    </div>` : "";

                const badgeDiv = showBadge ? `
                    <div style="
                        background: ${isDark ? "rgba(15, 23, 42, 0.92)" : "rgba(255, 255, 255, 0.95)"};
                        color: ${cColor};
                        border: 1.5px solid ${cColor};
                        border-radius: 9999px;
                        padding: 0px 6px;
                        font-size: 9.5px;
                        font-weight: 700;
                        line-height: 15px;
                        white-space: nowrap;
                        box-shadow: 0 1px 4px rgba(0,0,0,0.25);
                        display: flex;
                        align-items: center;
                        gap: 3px;
                    ">
                        <span>${badgeText}</span>
                    </div>` : "";

                const isDrilldownActive = effectiveMapConfig.enableDrilldown !== false;
                const labelHtml = `
                    <div style="
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        cursor: ${isDrilldownActive ? "pointer" : "default"};
                        user-select: none;
                        pointer-events: auto;
                        text-align: center;
                    ">
                        ${nameDiv}
                        ${badgeDiv}
                    </div>
                `;

                const icon = L.divIcon({
                    html: labelHtml,
                    className: "country-marker-label",
                    iconSize: [110, 36],
                    iconAnchor: [55, 18],
                });

                const badgeMarker = L.marker(coords, { icon });
                if (isDrilldownActive) {
                    badgeMarker.on("click", () => handleCountryClickOnMap(country));
                }
                if (effectiveMapConfig.showTooltips !== false) {
                    const customTooltip = getRowCustomTooltip(country);
                    if (customTooltip !== null) {
                        badgeMarker.bindTooltip(
                            `<div style="font-family: inherit; font-size: 11.5px; padding: 4px; line-height: 1.45;">${customTooltip}</div>`,
                            { direction: "top", offset: [0, -18] }
                        );
                    }
                }
                markersGroup.addLayer(badgeMarker);
            });
        }
    }, [rows, isStateLevel, isDark, activeCountryName, dynamicGeoData, handleCountryClickOnMap, handleDrilldownState, effectiveMapConfig]);

    // Keep Leaflet map tile sizes and bounds strictly in sync when switching between Globe / 2D Map or drilling down
    useEffect(() => {
        if (mapInstanceRef.current && (viewMode === "map" || isStateLevel)) {
            const timer = setTimeout(() => {
                mapInstanceRef.current?.invalidateSize();
            }, 100);
            return () => clearTimeout(timer);
        }
    }, [viewMode, isStateLevel]);

    useEffect(() => {
        if (level === "CountryWise") {
            const extracted = extractCountryOptions(rows);
            if (extracted.length > 1) {
                setAllCountryRows(rows);
                setCachedCountryOptions(extracted);
                if (onCountriesLoaded) {
                    onCountriesLoaded(extracted);
                }
            }
        }
    }, [rows, level, onCountriesLoaded]);

    // Build clean sorted list of unique countries for common FormSelect dropdown
    const countrySelectOptions = useMemo(() => {
        const list = cachedCountryOptions.length > 0
            ? cachedCountryOptions
            : extractCountryOptions(allCountryRows.length > 0 ? allCountryRows : (level === "CountryWise" ? rows : []));

        const hasSelected = selectedCountryFocus && list.some(o => o.value.toLowerCase() === selectedCountryFocus.toLowerCase());
        const fullList = (selectedCountryFocus && !hasSelected)
            ? [{ label: selectedCountryFocus, value: selectedCountryFocus }, ...list]
            : list;

        return [{ label: "🌍 All Countries", value: "" }, ...fullList];
    }, [cachedCountryOptions, allCountryRows, rows, level, selectedCountryFocus]);

    // Strictly tracks the parent setting prop so user dropdown interactions are NEVER overwritten
    const lastPropFocusCountryRef = useRef<string | undefined>(initialFocusCountry);

    // Reset Map View to default
    const handleResetView = () => {
        setSelectedCountryFocus("");
        setActiveCountryId(null);
        setActiveCountryName("");
        setLevel("CountryWise");
        if (mapInstanceRef.current) {
            safeFlyTo(mapInstanceRef.current, [20, 0], 2);
        }
        onCountryFocusChange?.("");
    };

    // Focus on selected country from dropdown with full focus
    const handleCountrySelect = useCallback((cName: string) => {
        setSelectedCountryFocus(cName);
        if (!cName) {
            handleResetView();
            return;
        }

        const clean = cName.toUpperCase().replace(/[^A-Z]/g, "");
        const candidateRows = allCountryRows.length > 0 ? allCountryRows : (level === "CountryWise" ? rows : []);
        const matchedCountry = candidateRows.find((r) => {
            const rName = (r.CountryName || r.countryName || r.Title || "").toUpperCase().replace(/[^A-Z]/g, "");
            return clean && rName === clean;
        });

        const dbCode = (matchedCountry?.CountryCode || matchedCountry?.countryCode || "").toUpperCase().trim();
        const iso = resolveIsoCountryCode(dbCode, cName);

        if (mapInstanceRef.current) {
            focusMapOnCountry(mapInstanceRef.current, cName, iso);
        }

        if (matchedCountry) {
            setActiveCountryId(matchedCountry.CountryMasterId || matchedCountry.countryMasterId || null);
            setActiveCountryName(cName);
            setLevel("StateWise");
        } else {
            setActiveCountryName(cName);
            setLevel("StateWise");
        }

        onCountryFocusChange?.(cName);
    }, [allCountryRows, rows, level, onCountryFocusChange]);

    // Auto-focus defaultCountry ONLY when parent settings prop actually changes
    useEffect(() => {
        const nextPropFocus = effectiveMapConfig.defaultFocusCountry || "";
        if (lastPropFocusCountryRef.current !== nextPropFocus) {
            lastPropFocusCountryRef.current = nextPropFocus;
            if (nextPropFocus) {
                handleCountrySelect(nextPropFocus);
            } else {
                handleResetView();
            }
        }
    }, [effectiveMapConfig.defaultFocusCountry, handleCountrySelect]);

    // Dynamic summary pills in footer
    const topSummary = useMemo(() => {
        if (!rows || rows.length === 0) return { title: "", items: [] };

        const sampleMetrics = getRowMetrics(rows[0]);
        const primaryMetric = sampleMetrics[0];
        const metricKey = primaryMetric ? primaryMetric.key : (isStateLevel ? "CityCount" : "StateCount");
        const metricLabel = primaryMetric ? primaryMetric.label : (isStateLevel ? "Cities" : "States");

        const sorted = [...rows]
            .sort((a, b) => Number(b[metricKey] ?? 0) - Number(a[metricKey] ?? 0))
            .slice(0, effectiveMapConfig.summaryCount || 5)
            .map((r) => {
                const name = r.StateName || r.stateName || r.CountryName || r.countryName || r.CountryCode || "Region";
                const metrics = getRowMetrics(r);
                const targetM = metrics.find((m) => m.key === metricKey) || metrics[0];
                return {
                    label: name,
                    val: targetM ? `${targetM.icon} ${targetM.formatted}` : `${r[metricKey] ?? 0}`,
                    color: getStateDistinctColor(name),
                };
            });

        return {
            title: isStateLevel ? `Top States by ${metricLabel}:` : `Top Territories / States by ${metricLabel}:`,
            items: sorted,
        };
    }, [isStateLevel, rows, effectiveMapConfig.summaryCount]);

    const hasSubToolbar = (
        isStateLevel ||
        effectiveMapConfig.showCountryFocusDropdown !== false ||
        effectiveMapConfig.showResetViewButton !== false ||
        effectiveMapConfig.showLevelToggle !== false
    );

    return (
        <DashboardChartCard
            title={title}
            className={className}
            showMenu={false}
            headerAction={
                <div className="flex items-center gap-1.5 shrink-0">
                    {geoLoading && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 animate-pulse border border-amber-200 dark:border-amber-800">
                            ⏳ Loading...
                        </span>
                    )}

                    {/* View Switch: 3D Globe vs 2D Map vs List */}
                    {(effectiveMapConfig.show3DGlobeButton !== false || effectiveMapConfig.show2DMapButton !== false || effectiveMapConfig.showListViewButton !== false) && (
                        <div className="flex items-center bg-gray-100 dark:bg-slate-800 p-0.5 rounded-lg text-[10.5px]">
                            {effectiveMapConfig.show3DGlobeButton !== false && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (isStateLevel) {
                                            setActiveCountryId(null);
                                            setActiveCountryName("");
                                            setLevel("CountryWise");
                                        }
                                        setViewMode("globe");
                                    }}
                                    className={`px-2 py-0.5 rounded-md font-medium transition-colors ${viewMode === "globe"
                                        ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                                        : "text-gray-500 hover:text-gray-700 dark:text-slate-400"
                                        }`}
                                    title="3D Interactive Spherical Globe"
                                >
                                    <span>🌍</span> <span className="hidden sm:inline">3D Globe</span><span className="sm:hidden">3D</span>
                                </button>
                            )}
                            {effectiveMapConfig.show2DMapButton !== false && (
                                <button
                                    type="button"
                                    onClick={() => setViewMode("map")}
                                    className={`px-2 py-0.5 rounded-md font-medium transition-colors ${viewMode === "map"
                                        ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                                        : "text-gray-500 hover:text-gray-700 dark:text-slate-400"
                                        }`}
                                    title="Flat 2D World Map"
                                >
                                    <span>🗺️</span> <span className="hidden sm:inline">2D Map</span><span className="sm:hidden">2D</span>
                                </button>
                            )}
                            {effectiveMapConfig.showListViewButton !== false && (
                                <button
                                    type="button"
                                    onClick={() => setViewMode("list")}
                                    className={`px-2 py-0.5 rounded-md font-medium transition-colors ${viewMode === "list"
                                        ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs"
                                        : "text-gray-500 hover:text-gray-700 dark:text-slate-400"
                                        }`}
                                    title="Data List View"
                                >
                                    <span>📋</span> <span className="hidden sm:inline">List</span>
                                </button>
                            )}
                        </div>
                    )}
                </div>
            }
            footer={
                effectiveMapConfig.showFooterSummary !== false && topSummary.items.length > 0 ? (
                    <div className="flex flex-wrap items-center justify-between gap-1.5 px-1 py-0.5">
                        <span className="text-[10.5px] font-medium text-gray-400 dark:text-slate-400">
                            {topSummary.title}
                        </span>
                        <div className="flex flex-wrap items-center gap-1.5">
                            {topSummary.items.map((item, idx) => (
                                <span
                                    key={idx}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-gray-50 dark:bg-slate-800/80 border border-gray-200/80 dark:border-slate-700/60 text-gray-700 dark:text-slate-300"
                                >
                                    <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                                    <span>{item.label}</span>
                                    <span className="font-semibold text-gray-900 dark:text-white">{item.val}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                ) : undefined
            }
        >
            {/* Sub-toolbar for Map Navigation, Focus & Level switch */}
            {hasSubToolbar && (
                <div className="flex flex-wrap items-center justify-between gap-1.5 mb-2.5 px-0.5">
                    {/* Left: Country focus & Back button */}
                    <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                        {isStateLevel && (
                            <button
                                type="button"
                                onClick={() => {
                                    setActiveCountryId(null);
                                    setActiveCountryName("");
                                    setLevel("CountryWise");
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-semibold bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 transition-colors shadow-xs shrink-0 max-w-[150px]"
                                title={activeCountryName ? `Back to All Countries (${activeCountryName})` : "Back to All Countries"}
                            >
                                <span>←</span>
                                <span className="truncate">{activeCountryName ? `All (${activeCountryName})` : "All Countries"}</span>
                            </button>
                        )}

                        {effectiveMapConfig.showCountryFocusDropdown !== false && (
                            <div
                                className="w-32 sm:w-40 min-w-[110px] max-w-[160px] shrink-0"
                                onMouseEnter={ensureCountryListLoaded}
                                onFocus={ensureCountryListLoaded}
                                onMouseDown={ensureCountryListLoaded}
                            >
                                <FormSelect
                                    value={selectedCountryFocus}
                                    onChange={(val) => handleCountrySelect(String(val || ""))}
                                    options={countrySelectOptions}
                                    placeholder="Focus Country"
                                    showSearch={true}
                                    showPlaceholderOption={false}
                                    className="text-[10.5px] [&_[tabindex]]:!py-0.5 [&_[tabindex]]:!px-2 [&_[tabindex]]:!min-h-[26px] [&_[tabindex]]:!h-[26px] [&_[tabindex]]:!text-[10.5px] [&_[tabindex]]:!font-medium [&_[tabindex]]:!rounded-lg [&_[tabindex]]:!border-gray-200 dark:[&_[tabindex]]:!border-slate-700 dark:[&_[tabindex]]:!bg-slate-800 dark:[&_[tabindex]]:!text-slate-200 [&>div:last-child]:!py-0.5 [&>div:last-child]:!px-2 [&>div:last-child]:!min-h-[26px] [&>div:last-child]:!h-[26px] [&>div:last-child]:!text-[10.5px] [&>div:last-child]:!font-medium [&>div:last-child]:!rounded-lg [&>div:last-child]:!border-gray-200 dark:[&>div:last-child]:!border-slate-700 dark:[&>div:last-child]:!bg-slate-800 dark:[&>div:last-child]:!text-slate-200"
                                />
                            </div>
                        )}
                    </div>

                    {/* Right: Reset Zoom & Level Switcher */}
                    <div className="flex items-center gap-1.5 shrink-0 ml-auto">
                        {effectiveMapConfig.showResetViewButton !== false && (
                            <button
                                type="button"
                                onClick={handleResetView}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10.5px] font-medium bg-gray-100 hover:bg-gray-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 transition-colors shadow-xs"
                                title="Reset map zoom & center"
                            >
                                <span>🎯</span>
                                <span>Reset</span>
                            </button>
                        )}

                        {effectiveMapConfig.showLevelToggle !== false && (
                            <div className="inline-flex items-center gap-0.5 bg-gray-100 dark:bg-slate-800 p-0.5 rounded-lg text-[10.5px]">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setActiveCountryId(null);
                                        setActiveCountryName("");
                                        setLevel("CountryWise");
                                    }}
                                    className={`px-2 py-0.5 rounded-md font-medium transition-colors ${level === "CountryWise" && !activeCountryId ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs" : "text-gray-500 hover:text-gray-700 dark:text-slate-400"}`}
                                >
                                    Country
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setLevel("StateWise")}
                                    className={`px-2 py-0.5 rounded-md font-medium transition-colors ${level === "StateWise" || activeCountryId ? "bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs" : "text-gray-500 hover:text-gray-700 dark:text-slate-400"}`}
                                >
                                    State
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
            <div
                className="w-full relative overflow-hidden bg-white dark:bg-slate-900/60 select-none rounded-2xl border border-gray-100/50 dark:border-slate-800/60 transition-colors"
                style={{ height: height ? `${height}px` : "360px" }}
            >
                {loading && (
                    <div className="absolute inset-0 z-[1000] flex items-center justify-center bg-white/70 dark:bg-slate-900/70 backdrop-blur-xs">
                        <div className="text-gray-600 dark:text-slate-300 text-xs font-medium animate-pulse">
                            Loading data...
                        </div>
                    </div>
                )}

                {/* Style override to eliminate any rectangular bounding box outline on clicked/focused SVG polygons and seamless ocean backdrop */}
                <style>{`
                    .leaflet-container {
                        background: ${isDark ? "#1e293b" : "#aad3df"} !important;
                    }
                    .leaflet-container path:focus,
                    .leaflet-container path:active,
                    .leaflet-container path:focus-visible,
                    .leaflet-container svg:focus,
                    .leaflet-container svg:active,
                    .leaflet-container svg:focus-visible,
                    .leaflet-container *:focus,
                    .leaflet-container *:focus-visible,
                    .leaflet-interactive:focus,
                    .leaflet-interactive:active,
                    .leaflet-interactive:focus-visible,
                    path.leaflet-interactive:focus,
                    path.leaflet-interactive:focus-visible,
                    path.leaflet-interactive:active {
                        outline: none !important;
                        box-shadow: none !important;
                    }
                `}</style>

                {/* 3D Interactive Rotating Spherical Globe */}
                {viewMode === "globe" && (
                    <div className="absolute inset-0 z-10 flex items-center justify-center bg-white dark:bg-slate-900">
                        <InteractiveGlobe3D
                            height={height}
                            rows={rows}
                            isDark={isDark}
                            onCountryClick={effectiveMapConfig.enableDrilldown !== false ? handleCountryClickOnMap : undefined}
                            focusedCountry={selectedCountryFocus}
                            showTooltips={effectiveMapConfig.showTooltips}
                        />
                    </div>
                )}

                {/* Interactive Leaflet Map View (Always mounted with real dimensions so flyTo never receives 0x0 / NaN) */}
                <div
                    ref={mapContainerRef}
                    className="w-full h-full z-0"
                    style={{
                        minHeight: "100%",
                        width: "100%",
                        visibility: viewMode === "map" ? "visible" : "hidden"
                    }}
                />

                {/* Fallback / Alternative Data List View */}
                {viewMode === "list" && (
                    <div className="absolute inset-0 z-10 bg-white dark:bg-slate-900 overflow-y-auto p-2 space-y-1.5">
                        <div className="grid grid-cols-12 text-[11px] font-semibold text-gray-400 dark:text-slate-400 border-b border-gray-100 dark:border-slate-800 pb-1.5 px-2">
                            <span className="col-span-5">{isStateLevel ? "State Name" : "Country Name"}</span>
                            <span className="col-span-4">{isStateLevel ? "Country" : "ISO Code"}</span>
                            <span className="col-span-3 text-right">
                                {getRowMetrics(rows[0])?.[0]?.label || (isStateLevel ? "Cities" : "States")}
                            </span>
                        </div>
                        {rows.map((row, idx) => {
                            const metrics = getRowMetrics(row);
                            const primaryM = metrics[0];
                            const displayVal = primaryM
                                ? `${primaryM.icon} ${primaryM.formatted}`
                                : String(isStateLevel ? (row.CityCount ?? row.cityCount ?? 0) : (row.StateCount ?? row.stateCount ?? 0));

                            const isClickable = effectiveMapConfig.enableDrilldown !== false;
                            return (
                                <div
                                    key={idx}
                                    onClick={() => {
                                        if (!isClickable) return;
                                        if (isStateLevel) handleDrilldownState(row);
                                        else handleCountryClickOnMap(row);
                                    }}
                                    className={`grid grid-cols-12 items-center text-[11.5px] px-2 py-1.5 rounded-lg border border-transparent transition-colors ${isClickable
                                        ? "hover:bg-gray-50 dark:hover:bg-slate-800/70 cursor-pointer hover:border-gray-200 dark:hover:border-slate-700"
                                        : "cursor-default"
                                        }`}
                                >
                                    <span className="col-span-5 font-medium text-gray-800 dark:text-slate-200 truncate">
                                        {isStateLevel ? (row.StateName || row.stateName) : (row.CountryName || row.countryName)}
                                    </span>
                                    <span className="col-span-4 text-gray-500 dark:text-slate-400 truncate text-[11px]">
                                        {isStateLevel ? (row.CountryName || row.countryName || activeCountryName || "-") : (row.CountryCode || row.countryCode || "-")}
                                    </span>
                                    <span className="col-span-3 text-right font-semibold text-indigo-600 dark:text-indigo-400 truncate">
                                        {displayVal}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </DashboardChartCard>
    );
}

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBatteryThreeQuarters,
  faClock,
  faEye,
  faEyeSlash,
  faGaugeHigh,
  faListUl,
  faLocationDot,
  faMobileScreen,
  faRoute,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import GoogleMapControls from "../../../../common/components/GoogleMapControls";
import { FormSelect } from "../../../../common/components/Forms";
import { ToastContainer } from "../../../../common/components/Toast";
import { API_CONFIG } from "../../../../common/config/api.config";
import { loadGoogleMaps, resolveGoogleApiKey } from "../../../../common/utils/googleMapsLoader";
import { calculateDistanceKM } from "../../../../common/utils/geoDistance";
import {
  getMapRouteDaySummary,
  getMapRouteDirections,
  getMapRouteList,
  getMapRouteUsers,
} from "../services/MapRouteService";
import type {
  MapRouteDaySummary,
  MapRoutePoint,
  MapRouteUser,
} from "../types/MapRoute.types";

const INDIA_CENTER: [number, number] = [22.9734, 78.6569];

const TYPE_STYLES: Record<string, { color: string; label: string; badgeClass: string }> = {
  punchin: {
    color: "#16a34a",
    label: "Punch In",
    badgeClass: "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  },
  tripstart: {
    color: "#2563eb",
    label: "Trip Start",
    badgeClass: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  },
  visit: {
    color: "#9333ea",
    label: "Visit",
    badgeClass: "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  },
  intermediate: {
    color: "#64748b",
    label: "Intermediate",
    badgeClass: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
  },
  tripend: {
    color: "#ea580c",
    label: "Trip End",
    badgeClass: "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  },
  punchout: {
    color: "#dc2626",
    label: "Punch Out",
    badgeClass: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
  },
};

function getTypeStyle(locationType: string) {
  return (
    TYPE_STYLES[(locationType || "").toLowerCase()] ?? {
      color: "#0284c7",
      label: locationType || "Point",
      badgeClass: "bg-sky-100 text-sky-700",
    }
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createRouteIcon(color: string, isIntermediate: boolean): L.DivIcon {
  const size = isIntermediate ? 12 : 24;
  const inner = isIntermediate ? 8 : 14;
  return L.divIcon({
    className: "ff-route-pin",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:rgba(15,23,42,0.12);display:flex;align-items:center;justify-content:center;">
      <div style="width:${inner}px;height:${inner}px;border-radius:9999px;background:${color};border:2px solid #ffffff;box-shadow:0 1px 4px rgba(0,0,0,0.35);"></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2)],
  });
}

function resolvePhotoUrl(rawPath?: string): string | null {
  const clean = (rawPath || "").trim();
  if (!clean) return null;
  if (clean.startsWith("http://") || clean.startsWith("https://")) return clean;
  return `${API_CONFIG.BASE_URL.replace(/\/$/, "")}/${clean.replace(/^\/+/, "")}`;
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function MapRoutePage() {
  const [users, setUsers] = useState<MapRouteUser[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<number>(0);
  const [selectedDate, setSelectedDate] = useState<string>(todayIso);

  const [points, setPoints] = useState<MapRoutePoint[]>([]);
  const [daySummary, setDaySummary] = useState<MapRouteDaySummary | null>(null);
  const [loading, setLoading] = useState(false);

  const [showIntermediate, setShowIntermediate] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedPointIdx, setSelectedPointIdx] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [mapEngine, setMapEngine] = useState<"loading" | "google" | "leaflet">("loading");

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  // Leaflet refs (fallback)
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const markerByIdxRef = useRef<Map<number, L.Marker>>(new Map());
  // Google Maps refs
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gMapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gMarkersRef = useRef<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gPolylineRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gMarkerByIdxRef = useRef<Map<number, { marker: any; html: string }>>(new Map());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gInfoWindowRef = useRef<any>(null);

  // Load user dropdown
  useEffect(() => {
    void (async () => {
      try {
        const list = await getMapRouteUsers(0);
        setUsers(list);
        if (list.length > 0) {
          setSelectedUserId(list[0].userId);
        }
      } catch (err) {
        setErrorMessage(err instanceof Error ? err.message : "Failed to load employees.");
      }
    })();
  }, []);

  const userOptions = useMemo(
    () => users.map((u) => ({ value: String(u.userId), label: u.userName })),
    [users]
  );

  const calculatedMapKM = useMemo(() => {
    if (points.length < 2) return 0;
    const parsePointMs = (pt: MapRoutePoint): number | null => {
      if (pt.eventDateTime) {
        const t = Date.parse(pt.eventDateTime);
        if (Number.isFinite(t)) return t;
      }
      if (pt.locationTime) {
        const m = /(\d{1,2}):(\d{2})(?::(\d{2}))?\s*(AM|PM)?/i.exec(pt.locationTime);
        if (m) {
          let h = Number(m[1]);
          const min = Number(m[2]);
          const sec = Number(m[3] || 0);
          const ampm = m[4]?.toUpperCase();
          if (ampm === "PM" && h < 12) h += 12;
          if (ampm === "AM" && h === 12) h = 0;
          return (h * 3600 + min * 60 + sec) * 1000;
        }
      }
      return null;
    };

    let total = 0;
    let anchor = points[0];
    let anchorMs = parsePointMs(anchor);
    for (let i = 1; i < points.length; i += 1) {
      const curr = points[i];
      const currMs = parsePointMs(curr);
      const dist = calculateDistanceKM(
        anchor.latitude,
        anchor.longitude,
        curr.latitude,
        curr.longitude
      );
      if (dist <= 0) continue;

      if (anchorMs !== null && currMs !== null) {
        const dtHours = Math.abs(currMs - anchorMs) / 3_600_000;
        const maxAllowedKm = Math.max(5, dtHours * 180);
        if (dist > maxAllowedKm) {
          continue; // Skip unrealistic GPS jump / ping-pong
        }
      } else if (dist > 50) {
        continue;
      }

      total += dist;
      anchor = curr;
      anchorMs = currMs;
    }
    return Number(total.toFixed(2));
  }, [points]);

  const handleApply = useCallback(async () => {
    if (!selectedUserId) {
      setErrorMessage("Please select an employee.");
      return;
    }
    setLoading(true);
    setErrorMessage(null);
    setSelectedPointIdx(null);
    try {
      const [routeList, summary] = await Promise.all([
        getMapRouteList(selectedUserId, selectedDate, selectedDate),
        getMapRouteDaySummary(selectedUserId, selectedDate, selectedDate),
      ]);
      setPoints(routeList);
      setDaySummary(summary);
      if (routeList.length === 0) {
        setIsDrawerOpen(true);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to load map route.");
    } finally {
      setLoading(false);
    }
  }, [selectedUserId, selectedDate]);

  const visiblePoints = useMemo(() => {
    return points.filter((p) =>
      showIntermediate ? true : p.locationType?.toLowerCase() !== "intermediate"
    );
  }, [points, showIntermediate]);

  // Initialize Google Maps (with Leaflet fallback if GoogleApiKey is unavailable)
  useEffect(() => {
    let cancelled = false;

    const initLeafletFallback = () => {
      if (!mapContainerRef.current || mapRef.current) return;
      const map = L.map(mapContainerRef.current, {
        center: INDIA_CENTER,
        zoom: 5,
        zoomControl: true,
      });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map);
      const layer = L.layerGroup().addTo(map);
      mapRef.current = map;
      layerRef.current = layer;
      setMapEngine("leaflet");
    };

    const initMap = async () => {
      if (!mapContainerRef.current || gMapRef.current) return;
      const key = await resolveGoogleApiKey();
      if (cancelled || !mapContainerRef.current) return;

      if (key) {
        try {
          const gmaps = await loadGoogleMaps(key);
          if (cancelled || !mapContainerRef.current) return;

          if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
            layerRef.current = null;
            markerByIdxRef.current.clear();
          }

          gMapRef.current = new gmaps.Map(mapContainerRef.current, {
            center: { lat: INDIA_CENTER[0], lng: INDIA_CENTER[1] },
            zoom: 5,
            mapTypeControl: true,
            streetViewControl: true,
            zoomControl: true,
            scaleControl: true,
            fullscreenControl: true,
          });
          gInfoWindowRef.current = new gmaps.InfoWindow();
          setMapEngine("google");
          return;
        } catch {
          // Fall back to Leaflet if Google Maps fails to load
        }
      }

      if (!cancelled) {
        initLeafletFallback();
      }
    };

    void initMap();

    return () => {
      cancelled = true;
      gMarkersRef.current.forEach((m) => m.setMap(null));
      gMarkersRef.current = [];
      gPolylineRef.current?.setMap(null);
      gPolylineRef.current = null;
      gMarkerByIdxRef.current.clear();
      gInfoWindowRef.current?.close();
      gMapRef.current = null;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
        markerByIdxRef.current.clear();
      }
    };
  }, []);

  // Render Polyline + Markers whenever visiblePoints or mapEngine changes
  useEffect(() => {
    const buildPopupHtml = (pt: MapRoutePoint, style: { color: string; label: string }) => `
      <div style="min-width:210px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;line-height:1.45;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
          <strong style="font-size:13px;color:#0f172a;">${escapeHtml(pt.title || style.label)}</strong>
          <span style="background:${style.color};color:#fff;padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:600;">${escapeHtml(style.label)}</span>
        </div>
        <div style="color:#475569;margin-bottom:3px;"><strong>Time:</strong> ${escapeHtml([pt.tripDate, pt.locationTime].filter(Boolean).join(" "))}</div>
        ${pt.location ? `<div style="color:#334155;"><strong>Location:</strong> ${escapeHtml(pt.location)}</div>` : ""}
      </div>
    `;

    if (mapEngine === "google" && gMapRef.current && window.google?.maps) {
      const gmaps = window.google.maps;
      const map = gMapRef.current;

      gMarkersRef.current.forEach((m) => m.setMap(null));
      gMarkersRef.current = [];
      gPolylineRef.current?.setMap(null);
      gPolylineRef.current = null;
      gMarkerByIdxRef.current.clear();
      gInfoWindowRef.current?.close();

      const bounds = new gmaps.LatLngBounds();
      const path: { lat: number; lng: number }[] = [];

      visiblePoints.forEach((pt, idx) => {
        if (!Number.isFinite(pt.latitude) || !Number.isFinite(pt.longitude)) return;
        if (pt.latitude === 0 && pt.longitude === 0) return;

        const style = getTypeStyle(pt.locationType);
        const isIntermediate = pt.locationType?.toLowerCase() === "intermediate";
        const position = { lat: pt.latitude, lng: pt.longitude };
        const popupHtml = buildPopupHtml(pt, style);

        const marker = new gmaps.Marker({
          position,
          map,
          title: pt.title || style.label,
          icon: {
            path: gmaps.SymbolPath.CIRCLE,
            fillColor: style.color,
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
            scale: isIntermediate ? 4.5 : 8,
          },
        });

        marker.addListener("click", () => {
          setSelectedPointIdx(idx);
          gInfoWindowRef.current?.setContent(popupHtml);
          gInfoWindowRef.current?.open({ anchor: marker, map });
        });

        gMarkersRef.current.push(marker);
        gMarkerByIdxRef.current.set(idx, { marker, html: popupHtml });
        path.push(position);
        bounds.extend(position);
      });

      if (path.length > 1) {
        gPolylineRef.current = new gmaps.Polyline({
          path,
          geodesic: true,
          strokeColor: "#004c9e",
          strokeOpacity: 0.75,
          strokeWeight: 4,
          map,
        });

        let cancelled = false;
        void getMapRouteDirections(path).then((roadPath) => {
          if (!cancelled && roadPath.length > 1 && gPolylineRef.current) {
            gPolylineRef.current.setPath(roadPath);
          }
        });

        if (path.length > 0) {
          map.fitBounds(bounds, 40);
          const listener = gmaps.event.addListenerOnce(map, "idle", () => {
            if (map.getZoom() > 16) map.setZoom(16);
          });
          void listener;
        }
        return () => {
          cancelled = true;
        };
      }

      if (path.length > 0) {
        map.fitBounds(bounds, 40);
        const listener = gmaps.event.addListenerOnce(map, "idle", () => {
          if (map.getZoom() > 16) map.setZoom(16);
        });
        void listener;
      } else {
        map.setCenter({ lat: INDIA_CENTER[0], lng: INDIA_CENTER[1] });
        map.setZoom(5);
      }
      return;
    }

    const map = mapRef.current;
    const layer = layerRef.current;
    if (mapEngine !== "leaflet" || !map || !layer) return;

    layer.clearLayers();
    markerByIdxRef.current.clear();

    const latLngs: [number, number][] = [];

    visiblePoints.forEach((pt, idx) => {
      if (!Number.isFinite(pt.latitude) || !Number.isFinite(pt.longitude)) return;
      if (pt.latitude === 0 && pt.longitude === 0) return;

      const style = getTypeStyle(pt.locationType);
      const isIntermediate = pt.locationType?.toLowerCase() === "intermediate";
      const marker = L.marker([pt.latitude, pt.longitude], {
        icon: createRouteIcon(style.color, isIntermediate),
      });

      const popupHtml = buildPopupHtml(pt, style);
      marker.bindPopup(popupHtml);
      marker.on("click", () => setSelectedPointIdx(idx));
      marker.addTo(layer);
      markerByIdxRef.current.set(idx, marker);
      latLngs.push([pt.latitude, pt.longitude]);
    });

    if (latLngs.length > 1) {
      L.polyline(latLngs, {
        color: "#004c9e",
        weight: 4,
        opacity: 0.75,
      }).addTo(layer);
    }

    if (latLngs.length > 0) {
      map.fitBounds(latLngs, { padding: [40, 40], maxZoom: 16 });
    } else {
      map.setView(INDIA_CENTER, 5);
    }
  }, [visiblePoints, mapEngine]);

  const handleFocusPoint = (pt: MapRoutePoint, idx: number) => {
    setSelectedPointIdx(idx);
    if (!Number.isFinite(pt.latitude) || !Number.isFinite(pt.longitude)) return;

    if (mapEngine === "google" && gMapRef.current) {
      const map = gMapRef.current;
      map.panTo({ lat: pt.latitude, lng: pt.longitude });
      map.setZoom(16);
      const entry = gMarkerByIdxRef.current.get(idx);
      if (entry && gInfoWindowRef.current) {
        gInfoWindowRef.current.setContent(entry.html);
        gInfoWindowRef.current.open({ anchor: entry.marker, map });
      }
      return;
    }

    const map = mapRef.current;
    const marker = markerByIdxRef.current.get(idx);
    if (map) {
      map.setView([pt.latitude, pt.longitude], 16, { animate: true });
      marker?.openPopup();
    }
  };

  const startPhoto = resolvePhotoUrl(daySummary?.startMeterReadingPhoto);
  const endPhoto = resolvePhotoUrl(daySummary?.endMeterReadingPhoto);

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title="Map Route"
        subtitle="Employee day-wise route, visits, meter readings, and device summary."
        showAdd={false}
        onRefresh={() => void handleApply()}
        loading={loading}
      />

      {/* Top Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="min-w-[240px]">
            <FormSelect
              id="ddUser"
              value={selectedUserId ? String(selectedUserId) : ""}
              onChange={(val) => setSelectedUserId(Number(val) || 0)}
              options={userOptions}
              placeholder="Select Employee"
            />
          </div>

          <input
            id="txtStartDate"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl border border-line dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#004c9e]/30"
          />

          <button
            id="btnSave"
            type="button"
            onClick={() => void handleApply()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-semibold bg-[#004c9e] text-white hover:bg-[#003b7d] disabled:opacity-60 transition"
          >
            <FontAwesomeIcon icon={faRoute} />
            <span>{loading ? "Loading..." : "Apply"}</span>
          </button>

          <button
            id="btnPointShow"
            type="button"
            onClick={() => setShowIntermediate((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${showIntermediate
                ? "bg-slate-800 text-white border-slate-800"
                : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-line dark:border-slate-700 hover:bg-slate-100"
              }`}
          >
            <FontAwesomeIcon icon={showIntermediate ? faEye : faEyeSlash} />
            <span>
              {showIntermediate ? "Hide Intermediate Points" : "Show Intermediate Points"}
            </span>
          </button>
        </div>

        <button
          id="btnViewDetails"
          type="button"
          onClick={() => setIsDrawerOpen((prev) => !prev)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-line dark:border-slate-700 hover:bg-slate-200/70 transition"
        >
          <FontAwesomeIcon icon={faListUl} />
          <span>View Details ({visiblePoints.length})</span>
        </button>
      </div>

      {/* Map + View Details Offcanvas Drawer */}
      <div className="relative bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs h-[calc(100vh-230px)] min-h-[480px]">
        <div ref={mapContainerRef} id="map" className="w-full h-full z-0" />
        <GoogleMapControls
          gMap={gMapRef.current}
          isGoogleReady={mapEngine === "google"}
          onFitAll={() => {
            if (mapEngine === "google" && gMapRef.current && window.google?.maps && visiblePoints.length > 0) {
              const gmaps = window.google.maps;
              const bounds = new gmaps.LatLngBounds();
              visiblePoints.forEach((pt) => {
                if (Number.isFinite(pt.latitude) && Number.isFinite(pt.longitude) && (pt.latitude !== 0 || pt.longitude !== 0)) {
                  bounds.extend({ lat: pt.latitude, lng: pt.longitude });
                }
              });
              gMapRef.current.fitBounds(bounds, 40);
            }
          }}
          onError={setErrorMessage}
        />

        {isDrawerOpen && (
          <div className="absolute top-0 left-0 bottom-0 z-[1000] w-96 max-w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur border-r border-line dark:border-slate-800 shadow-xl flex flex-col">
            <div className="px-4 py-3 border-b border-line dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Route & Day Summary
                </h3>
                <p className="text-[11px] text-slate-500">
                  {daySummary?.userName || "Select an employee & click Apply"} ({selectedDate})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsDrawerOpen(false)}
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <FontAwesomeIcon icon={faXmark} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {/* Day Summary Card */}
              {daySummary && (
                <div className="rounded-xl border border-line dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50 p-3 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 dark:text-white">
                      {daySummary.attendanceStatus || "No Attendance"}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Work: {daySummary.workingHours} | Travel: {daySummary.travelTime}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-line dark:border-slate-800">
                      <div className="text-[10px] text-slate-500">Map KM</div>
                      <div className="text-xs font-bold text-[#004c9e]">
                        {daySummary.mapKM > 0 ? daySummary.mapKM : calculatedMapKM}
                      </div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-line dark:border-slate-800">
                      <div className="text-[10px] text-slate-500">Reading KM</div>
                      <div className="text-xs font-bold text-emerald-600">{daySummary.readingKM}</div>
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-line dark:border-slate-800">
                      <div className="text-[10px] text-slate-500">Visits / Inq / Ord</div>
                      <div className="text-xs font-bold text-slate-800 dark:text-white">
                        {daySummary.visitCount} / {daySummary.inquiryCount} / {daySummary.orderCount}
                      </div>
                    </div>
                  </div>

                  {/* Meter Readings & Photos */}
                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-line dark:border-slate-800">
                      <div className="flex items-center gap-1 text-slate-500 mb-1">
                        <FontAwesomeIcon icon={faGaugeHigh} className="text-[10px]" />
                        <span>Start Meter: <strong>{daySummary.startMeterReading}</strong></span>
                      </div>
                      {startPhoto && (
                        <a href={startPhoto} target="_blank" rel="noreferrer" className="text-[#004c9e] underline">
                          View Start Photo
                        </a>
                      )}
                    </div>
                    <div className="bg-white dark:bg-slate-900 rounded-lg p-2 border border-line dark:border-slate-800">
                      <div className="flex items-center gap-1 text-slate-500 mb-1">
                        <FontAwesomeIcon icon={faGaugeHigh} className="text-[10px]" />
                        <span>End Meter: <strong>{daySummary.endMeterReading}</strong></span>
                      </div>
                      {endPhoto && (
                        <a href={endPhoto} target="_blank" rel="noreferrer" className="text-[#004c9e] underline">
                          View End Photo
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Device Info */}
                  {(daySummary.phoneModelNo || daySummary.imeiNumber || daySummary.lastBatteryPercentage) && (
                    <div className="pt-2 border-t border-line dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                      <div className="flex items-center gap-1.5">
                        <FontAwesomeIcon icon={faMobileScreen} className="text-[10px] text-slate-400" />
                        <span>
                          {[daySummary.phoneBrandName, daySummary.phoneModelNo, daySummary.phoneOSVersion]
                            .filter(Boolean)
                            .join(" • ") || "-"}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-500">
                        <span>IMEI: {daySummary.imeiNumber || "-"}</span>
                        <span className="inline-flex items-center gap-1">
                          <FontAwesomeIcon icon={faBatteryThreeQuarters} />
                          {daySummary.lastBatteryPercentage ? `${daySummary.lastBatteryPercentage}%` : "-"}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Chronological Timeline */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-700 dark:text-slate-200 uppercase tracking-wide">
                  Timeline ({visiblePoints.length})
                </h4>
                {visiblePoints.length === 0 ? (
                  <div className="text-center py-8 text-xs text-slate-500">
                    No route points found for this date.
                  </div>
                ) : (
                  visiblePoints.map((pt, idx) => {
                    const style = getTypeStyle(pt.locationType);
                    const isSelected = selectedPointIdx === idx;
                    return (
                      <button
                        key={`${pt.locationType}-${idx}`}
                        type="button"
                        onClick={() => handleFocusPoint(pt, idx)}
                        className={`w-full text-left p-2.5 rounded-xl border transition ${isSelected
                            ? "border-[#004c9e] bg-sky-50/70 dark:bg-sky-950/30"
                            : "border-line dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-slate-300"
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {pt.title || style.label}
                          </span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${style.badgeClass}`}>
                            {style.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-0.5">
                          <FontAwesomeIcon icon={faClock} className="text-[10px]" />
                          <span>{[pt.tripDate, pt.locationTime].filter(Boolean).join(" • ")}</span>
                          {(pt.mapKM > 0 || pt.readingKM > 0) && (
                            <span className="ml-auto text-[10px] font-semibold text-slate-600">
                              {pt.mapKM > 0 ? `${pt.mapKM} km` : `${pt.readingKM} mtr`}
                            </span>
                          )}
                        </div>
                        {pt.location && (
                          <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                            <FontAwesomeIcon icon={faLocationDot} className="text-[10px] mt-0.5 shrink-0" />
                            <span className="line-clamp-2">{pt.location}</span>
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      <ToastContainer
        message={errorMessage ?? undefined}
        variant="danger"
        onClose={() => setErrorMessage(null)}
      />
    </div>
  );
}

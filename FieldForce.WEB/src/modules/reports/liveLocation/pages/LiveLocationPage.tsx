import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowsRotate,
  faClock,
  faListUl,
  faLocationDot,
  faMagnifyingGlass,
  faPhone,
  faUserCheck,
  faUserClock,
  faUsers,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import PageHeaderSection from "../../../../common/components/PageHeaderSection";
import GoogleMapControls from "../../../../common/components/GoogleMapControls";
import { ToastContainer } from "../../../../common/components/Toast";
import { loadGoogleMaps, resolveGoogleApiKey } from "../../../../common/utils/googleMapsLoader";
import { getLiveLocationData } from "../services/LiveLocationService";
import type {
  LiveLocationMapItem,
  LiveLocationStatusFilter,
} from "../types/LiveLocation.types";

const INDIA_CENTER: [number, number] = [22.9734, 78.6569];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function createPinIcon(isPunchIn: boolean): L.DivIcon {
  const fill = isPunchIn ? "#16a34a" : "#dc2626";
  const ring = isPunchIn ? "rgba(22, 163, 74, 0.25)" : "rgba(220, 38, 38, 0.25)";
  return L.divIcon({
    className: "ff-live-pin",
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:${ring};display:flex;align-items:center;justify-content:center;">
      <div style="width:16px;height:16px;border-radius:9999px;background:${fill};border:2.5px solid #ffffff;box-shadow:0 2px 6px rgba(0,0,0,0.35);"></div>
    </div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -14],
  });
}

export default function LiveLocationPage() {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [items, setItems] = useState<LiveLocationMapItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [punchInCount, setPunchInCount] = useState(0);
  const [punchOutCount, setPunchOutCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState<LiveLocationStatusFilter>("ALL");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [googleApiKey, setGoogleApiKey] = useState<string>("");
  const [mapEngine, setMapEngine] = useState<"loading" | "google" | "leaflet">("loading");
  const [autoRefresh, setAutoRefresh] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  // Leaflet refs (fallback)
  const mapRef = useRef<L.Map | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);
  const markerByUserRef = useRef<Map<number, L.Marker>>(new Map());
  // Google Maps refs
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gMapRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gMarkersRef = useRef<any[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gMarkerByUserRef = useRef<Map<number, { marker: any; html: string }>>(new Map());
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const gInfoWindowRef = useRef<any>(null);

  const fetchLocations = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getLiveLocationData(0);
      const data = res?.data;
      const list = Array.isArray(data?.items) ? data.items : [];
      setItems(list);
      setTotalCount(data?.totalCount ?? list.length);
      setPunchInCount(
        data?.punchInCount ??
        list.filter((x) => x.locationType?.toLowerCase() === "punchin").length
      );
      setPunchOutCount(
        data?.punchOutCount ??
        list.filter((x) => x.locationType?.toLowerCase() === "punchout").length
      );
      const resolvedKey = await resolveGoogleApiKey(data?.googleApiKey);
      if (resolvedKey) {
        setGoogleApiKey(resolvedKey);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to load live locations.";
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchLocations();
  }, [fetchLocations]);

  const filteredItems = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return items.filter((item) => {
      const matchesStatus =
        statusFilter === "ALL" ||
        item.locationType?.toLowerCase() === statusFilter.toLowerCase();
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        item.userName.toLowerCase().includes(q) ||
        item.personalMobileNo.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q)
      );
    });
  }, [items, searchText, statusFilter]);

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
      markersLayerRef.current = layer;
      setMapEngine("leaflet");
    };

    const initMap = async () => {
      if (!mapContainerRef.current || gMapRef.current) return;

      const key = googleApiKey || (await resolveGoogleApiKey());
      if (cancelled || !mapContainerRef.current) return;

      if (key) {
        try {
          const gmaps = await loadGoogleMaps(key);
          if (cancelled || !mapContainerRef.current) return;

          if (mapRef.current) {
            mapRef.current.remove();
            mapRef.current = null;
            markersLayerRef.current = null;
            markerByUserRef.current.clear();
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
    };
  }, [googleApiKey]);

  // Cleanup map instances on unmount
  useEffect(() => {
    return () => {
      gMarkersRef.current.forEach((m) => m.setMap(null));
      gMarkersRef.current = [];
      gMarkerByUserRef.current.clear();
      gInfoWindowRef.current?.close();
      gMapRef.current = null;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersLayerRef.current = null;
        markerByUserRef.current.clear();
      }
    };
  }, []);

  // Plot markers whenever filteredItems or active mapEngine changes
  useEffect(() => {
    const buildPopupHtml = (emp: LiveLocationMapItem, isPunchIn: boolean) => {
      const badgeColor = isPunchIn ? "#16a34a" : "#dc2626";
      const badgeLabel = isPunchIn ? "Punched In" : "Punched Out";
      return `
        <div style="min-width:210px;font-family:system-ui,-apple-system,sans-serif;font-size:12px;line-height:1.45;">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
            <strong style="font-size:13px;color:#0f172a;">${escapeHtml(emp.userName || "Employee")}</strong>
            <span style="background:${badgeColor};color:#fff;padding:2px 8px;border-radius:9999px;font-size:10px;font-weight:600;">${badgeLabel}</span>
          </div>
          ${emp.personalMobileNo ? `<div style="color:#475569;margin-bottom:3px;"><strong>Mobile:</strong> ${escapeHtml(emp.personalMobileNo)}</div>` : ""}
          <div style="color:#475569;margin-bottom:3px;"><strong>Date & Time:</strong> ${escapeHtml([emp.tripDate, emp.locationTime].filter(Boolean).join(" "))}</div>
          ${emp.location ? `<div style="color:#334155;"><strong>Location:</strong> ${escapeHtml(emp.location)}</div>` : ""}
        </div>
      `;
    };

    if (mapEngine === "google" && gMapRef.current && window.google?.maps) {
      const gmaps = window.google.maps;
      const map = gMapRef.current;

      gMarkersRef.current.forEach((m) => m.setMap(null));
      gMarkersRef.current = [];
      gMarkerByUserRef.current.clear();
      gInfoWindowRef.current?.close();

      const bounds = new gmaps.LatLngBounds();
      let validCount = 0;

      filteredItems.forEach((emp) => {
        if (!Number.isFinite(emp.latitude) || !Number.isFinite(emp.longitude)) return;
        if (emp.latitude === 0 && emp.longitude === 0) return;

        const isPunchIn = emp.locationType?.toLowerCase() === "punchin";
        const position = { lat: emp.latitude, lng: emp.longitude };
        const popupHtml = buildPopupHtml(emp, isPunchIn);

        const marker = new gmaps.Marker({
          position,
          map,
          title: emp.userName || "Employee",
          icon: {
            path: gmaps.SymbolPath.CIRCLE,
            fillColor: isPunchIn ? "#16a34a" : "#dc2626",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2.5,
            scale: 8,
          },
        });

        marker.addListener("click", () => {
          setSelectedUserId(emp.userId);
          gInfoWindowRef.current?.setContent(popupHtml);
          gInfoWindowRef.current?.open({ anchor: marker, map });
        });

        gMarkersRef.current.push(marker);
        gMarkerByUserRef.current.set(emp.userId, { marker, html: popupHtml });
        bounds.extend(position);
        validCount += 1;
      });

      if (validCount > 0) {
        map.fitBounds(bounds, 40);
        const listener = gmaps.event.addListenerOnce(map, "idle", () => {
          if (map.getZoom() > 15) map.setZoom(15);
        });
        void listener;
      } else {
        map.setCenter({ lat: INDIA_CENTER[0], lng: INDIA_CENTER[1] });
        map.setZoom(5);
      }
      return;
    }

    const map = mapRef.current;
    const layer = markersLayerRef.current;
    if (mapEngine !== "leaflet" || !map || !layer) return;

    layer.clearLayers();
    markerByUserRef.current.clear();

    const bounds: [number, number][] = [];

    filteredItems.forEach((emp) => {
      if (!Number.isFinite(emp.latitude) || !Number.isFinite(emp.longitude)) return;
      if (emp.latitude === 0 && emp.longitude === 0) return;

      const isPunchIn = emp.locationType?.toLowerCase() === "punchin";
      const marker = L.marker([emp.latitude, emp.longitude], {
        icon: createPinIcon(isPunchIn),
      });

      const popupHtml = buildPopupHtml(emp, isPunchIn);
      marker.bindPopup(popupHtml);
      marker.on("click", () => {
        setSelectedUserId(emp.userId);
      });
      marker.addTo(layer);
      markerByUserRef.current.set(emp.userId, marker);
      bounds.push([emp.latitude, emp.longitude]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
    } else {
      map.setView(INDIA_CENTER, 5);
    }
  }, [filteredItems, mapEngine]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      void fetchLocations();
    }, 30000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, fetchLocations]);

  const handleFitAll = useCallback(() => {
    if (mapEngine === "google" && gMapRef.current && window.google?.maps) {
      const gmaps = window.google.maps;
      const bounds = new gmaps.LatLngBounds();
      let count = 0;
      filteredItems.forEach((emp) => {
        if (!Number.isFinite(emp.latitude) || !Number.isFinite(emp.longitude)) return;
        if (emp.latitude === 0 && emp.longitude === 0) return;
        bounds.extend({ lat: emp.latitude, lng: emp.longitude });
        count += 1;
      });
      if (count > 0) {
        gMapRef.current.fitBounds(bounds, 40);
      } else {
        gMapRef.current.setCenter({ lat: INDIA_CENTER[0], lng: INDIA_CENTER[1] });
        gMapRef.current.setZoom(5);
      }
    }
  }, [filteredItems, mapEngine]);

  const handleFocusEmployee = (emp: LiveLocationMapItem) => {
    setSelectedUserId(emp.userId);
    if (!Number.isFinite(emp.latitude) || !Number.isFinite(emp.longitude)) return;

    if (mapEngine === "google" && gMapRef.current) {
      const map = gMapRef.current;
      map.panTo({ lat: emp.latitude, lng: emp.longitude });
      map.setZoom(15);
      const entry = gMarkerByUserRef.current.get(emp.userId);
      if (entry && gInfoWindowRef.current) {
        gInfoWindowRef.current.setContent(entry.html);
        gInfoWindowRef.current.open({ anchor: entry.marker, map });
      }
      return;
    }

    const map = mapRef.current;
    const marker = markerByUserRef.current.get(emp.userId);
    if (map) {
      map.setView([emp.latitude, emp.longitude], 15, { animate: true });
      marker?.openPopup();
    }
  };

  return (
    <div className="space-y-2">
      <PageHeaderSection
        title="Live Location"
        subtitle="Real-time employee PunchIn / PunchOut GPS tracking on map."
        showAdd={false}
        onRefresh={() => void fetchLocations()}
        loading={loading}
      />

      {/* Top Filter & Summary Bar */}
      <div className="bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl p-3 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[230px]">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"
            />
            <input
              id="txtSearch"
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search employee name, mobile, location..."
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-xl border border-line dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-[#004c9e]/30"
            />
          </div>

          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${statusFilter === "ALL"
                ? "bg-[#004c9e] text-white border-[#004c9e]"
                : "bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-line dark:border-slate-700 hover:bg-slate-100"
              }`}
          >
            <FontAwesomeIcon icon={faUsers} />
            <span>All Employees</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/15">
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("PunchIn")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${statusFilter === "PunchIn"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100"
              }`}
          >
            <FontAwesomeIcon icon={faUserCheck} />
            <span>Punched In</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/10">
              {punchInCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setStatusFilter("PunchOut")}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${statusFilter === "PunchOut"
                ? "bg-rose-600 text-white border-rose-600"
                : "bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800 hover:bg-rose-100"
              }`}
          >
            <FontAwesomeIcon icon={faUserClock} />
            <span>Punched Out</span>
            <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-black/10">
              {punchOutCount}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="btnViewDetails"
            type="button"
            onClick={() => setIsDrawerOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-line dark:border-slate-700 hover:bg-slate-200/70 transition"
          >
            <FontAwesomeIcon icon={faListUl} />
            <span>View Details ({filteredItems.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRefresh((p) => !p)}
            title="Auto-refresh every 30 seconds"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${autoRefresh
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-line dark:border-slate-700 hover:bg-slate-50"
              }`}
          >
            <span className={`w-2 h-2 rounded-full ${autoRefresh ? "bg-white animate-pulse" : "bg-slate-400"}`} />
            <span>Live 30s</span>
          </button>

          <button
            type="button"
            onClick={() => void fetchLocations()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#004c9e] text-white hover:bg-[#003b7d] disabled:opacity-60 transition"
          >
            <FontAwesomeIcon icon={faArrowsRotate} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Map + Left Offcanvas Employee Details Drawer */}
      <div className="relative bg-white dark:bg-slate-900 border border-line dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs h-[calc(100vh-230px)] min-h-[480px]">
        <div ref={mapContainerRef} id="map" className="w-full h-full z-0" />
        <GoogleMapControls
          gMap={gMapRef.current}
          isGoogleReady={mapEngine === "google"}
          onFitAll={handleFitAll}
          onError={setErrorMessage}
        />

        {/* Left Side Drawer (_MapViewDetails) */}
        {isDrawerOpen && (
          <div className="absolute top-0 left-0 bottom-0 z-[1000] w-80 max-w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur border-r border-line dark:border-slate-800 shadow-xl flex flex-col">
            <div className="px-4 py-3 border-b border-line dark:border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Employee Locations
                </h3>
                <p className="text-[11px] text-slate-500">
                  Showing {filteredItems.length} of {totalCount} employees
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

            <div className="flex-1 overflow-y-auto p-3 space-y-2.5">
              {filteredItems.length === 0 ? (
                <div className="text-center py-10 text-xs text-slate-500">
                  No employee locations match the current filter.
                </div>
              ) : (
                filteredItems.map((emp) => {
                  const isPunchIn = emp.locationType?.toLowerCase() === "punchin";
                  const isSelected = selectedUserId === emp.userId;
                  return (
                    <button
                      key={emp.userId}
                      type="button"
                      onClick={() => handleFocusEmployee(emp)}
                      className={`w-full text-left p-3 rounded-xl border transition ${isSelected
                          ? "border-[#004c9e] bg-sky-50/70 dark:bg-sky-950/30"
                          : "border-line dark:border-slate-800 bg-white dark:bg-slate-800/60 hover:border-slate-300"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {emp.userName || `User #${emp.userId}`}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${isPunchIn
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"
                            }`}
                        >
                          {isPunchIn ? "Punched In" : "Punched Out"}
                        </span>
                      </div>

                      {emp.personalMobileNo && (
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                          <FontAwesomeIcon icon={faPhone} className="text-[10px] text-slate-400" />
                          <span>{emp.personalMobileNo}</span>
                        </div>
                      )}

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 mb-1">
                        <FontAwesomeIcon icon={faClock} className="text-[10px] text-slate-400" />
                        <span>
                          {[emp.tripDate, emp.locationTime].filter(Boolean).join(" • ") || "-"}
                        </span>
                      </div>

                      {emp.location && (
                        <div className="flex items-start gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          <FontAwesomeIcon
                            icon={faLocationDot}
                            className="text-[10px] text-slate-400 mt-0.5 shrink-0"
                          />
                          <span className="line-clamp-2">{emp.location}</span>
                        </div>
                      )}
                    </button>
                  );
                })
              )}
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

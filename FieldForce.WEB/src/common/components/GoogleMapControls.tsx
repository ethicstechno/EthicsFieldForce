import { useEffect, useRef, useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCompressArrowsAlt,
  faLocationCrosshairs,
  faMagnifyingGlass,
  faTrafficLight,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";

interface GoogleMapControlsProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  gMap: any;
  isGoogleReady: boolean;
  onFitAll?: () => void;
  onError?: (msg: string) => void;
}

export default function GoogleMapControls({
  gMap,
  isGoogleReady,
  onFitAll,
  onError,
}: GoogleMapControlsProps) {
  const [searchText, setSearchText] = useState("");
  const [showTraffic, setShowTraffic] = useState(false);
  const [locating, setLocating] = useState(false);

  const inputRef = useRef<HTMLInputElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const trafficLayerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const searchMarkerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const myLocMarkerRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const infoWindowRef = useRef<any>(null);

  // Attach Google Places Autocomplete when available
  useEffect(() => {
    if (!isGoogleReady || !gMap || !inputRef.current || !window.google?.maps?.places) return;
    const gmaps = window.google.maps;
    const autocomplete = new gmaps.places.Autocomplete(inputRef.current, {
      fields: ["geometry", "name", "formatted_address"],
    });
    autocomplete.bindTo("bounds", gMap);

    const listener = autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (!place?.geometry?.location) return;

      if (place.geometry.viewport) {
        gMap.fitBounds(place.geometry.viewport);
      } else {
        gMap.setCenter(place.geometry.location);
        gMap.setZoom(16);
      }

      searchMarkerRef.current?.setMap(null);
      searchMarkerRef.current = new gmaps.Marker({
        map: gMap,
        position: place.geometry.location,
        title: place.name || place.formatted_address || "Searched Location",
      });

      if (!infoWindowRef.current) {
        infoWindowRef.current = new gmaps.InfoWindow();
      }
      infoWindowRef.current.setContent(
        `<div style="font-size:12px;font-family:system-ui,sans-serif;max-width:220px;">
          <strong style="color:#0f172a;">${place.name || "Location"}</strong>
          ${place.formatted_address ? `<div style="color:#475569;margin-top:2px;">${place.formatted_address}</div>` : ""}
        </div>`
      );
      infoWindowRef.current.open({ anchor: searchMarkerRef.current, map: gMap });
    });

    return () => {
      gmaps.event.removeListener(listener);
    };
  }, [isGoogleReady, gMap]);

  // Toggle Traffic Layer
  useEffect(() => {
    if (!isGoogleReady || !gMap || !window.google?.maps) return;
    const gmaps = window.google.maps;
    if (showTraffic) {
      if (!trafficLayerRef.current) {
        trafficLayerRef.current = new gmaps.TrafficLayer();
      }
      trafficLayerRef.current.setMap(gMap);
    } else {
      trafficLayerRef.current?.setMap(null);
    }
  }, [showTraffic, isGoogleReady, gMap]);

  // Cleanup markers/layers on unmount
  useEffect(() => {
    return () => {
      trafficLayerRef.current?.setMap(null);
      searchMarkerRef.current?.setMap(null);
      myLocMarkerRef.current?.setMap(null);
      infoWindowRef.current?.close();
    };
  }, []);

  // Geocoder fallback on Enter / Search submit
  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const query = searchText.trim();
    if (!query || !isGoogleReady || !gMap || !window.google?.maps) return;

    const gmaps = window.google.maps;
    const geocoder = new gmaps.Geocoder();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    geocoder.geocode({ address: query }, (results: any, status: string) => {
      if (status === "OK" && results && results[0]?.geometry?.location) {
        const loc = results[0].geometry.location;
        gMap.setCenter(loc);
        gMap.setZoom(15);

        searchMarkerRef.current?.setMap(null);
        searchMarkerRef.current = new gmaps.Marker({
          map: gMap,
          position: loc,
          title: results[0].formatted_address || query,
        });

        if (!infoWindowRef.current) {
          infoWindowRef.current = new gmaps.InfoWindow();
        }
        infoWindowRef.current.setContent(
          `<div style="font-size:12px;font-family:system-ui,sans-serif;max-width:220px;">
            <strong style="color:#0f172a;">${results[0].formatted_address || query}</strong>
          </div>`
        );
        infoWindowRef.current.open({ anchor: searchMarkerRef.current, map: gMap });
      } else {
        onError?.("Location not found on Google Maps.");
      }
    });
  };

  const handleLocateMe = () => {
    if (!isGoogleReady || !gMap || !window.google?.maps) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      onError?.("Geolocation is not supported in this browser.");
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        const gmaps = window.google.maps;
        const position = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        gMap.panTo(position);
        gMap.setZoom(16);

        myLocMarkerRef.current?.setMap(null);
        myLocMarkerRef.current = new gmaps.Marker({
          map: gMap,
          position,
          title: "Your Current Location",
          icon: {
            path: gmaps.SymbolPath.CIRCLE,
            fillColor: "#2563eb",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 3,
            scale: 9,
          },
        });

        if (!infoWindowRef.current) {
          infoWindowRef.current = new gmaps.InfoWindow();
        }
        infoWindowRef.current.setContent(
          `<div style="font-size:12px;font-family:system-ui,sans-serif;">
            <strong style="color:#1d4ed8;">Your Live Location</strong>
            <div style="color:#475569;margin-top:2px;">${position.lat.toFixed(6)}, ${position.lng.toFixed(6)}</div>
          </div>`
        );
        infoWindowRef.current.open({ anchor: myLocMarkerRef.current, map: gMap });
      },
      (err) => {
        setLocating(false);
        onError?.(err.message || "Unable to access your current GPS location.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleClearSearch = () => {
    setSearchText("");
    searchMarkerRef.current?.setMap(null);
    infoWindowRef.current?.close();
  };

  if (!isGoogleReady) return null;

  return (
    <>
      {/* Floating Google Maps Search Bar */}
      <form
        onSubmit={handleSearchSubmit}
        className="absolute top-3 left-1/2 -translate-x-1/2 z-10 w-[calc(100%-220px)] min-w-[200px] max-w-sm hidden sm:block"
      >
        <div className="relative flex items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-xs rounded-full shadow-lg border border-slate-200 dark:border-slate-700">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="absolute left-3.5 text-slate-400 text-xs pointer-events-none"
          />
          <input
            ref={inputRef}
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="Search place, area, city on Google Maps..."
            className="w-full pl-9 pr-8 py-2 rounded-full bg-transparent text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {searchText && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-3 text-slate-400 hover:text-slate-600"
              aria-label="Clear map search"
            >
              <FontAwesomeIcon icon={faXmark} className="text-xs" />
            </button>
          )}
        </div>
      </form>

      {/* Floating Right Action Pills (Traffic, My Live Location, Fit All) */}
      <div className="absolute top-14 right-2.5 z-10 flex flex-col gap-2">
        <button
          type="button"
          onClick={handleLocateMe}
          disabled={locating}
          title="Show My Live Location"
          className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#004c9e] hover:bg-slate-50 transition"
        >
          <FontAwesomeIcon
            icon={faLocationCrosshairs}
            spin={locating}
            className={`text-sm ${locating ? "text-[#004c9e]" : ""}`}
          />
        </button>

        <button
          type="button"
          onClick={() => setShowTraffic((p) => !p)}
          title={showTraffic ? "Hide Live Traffic" : "Show Live Traffic"}
          className={`w-10 h-10 rounded-xl border shadow-md flex items-center justify-center transition ${
            showTraffic
              ? "bg-[#004c9e] text-white border-[#004c9e]"
              : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:text-[#004c9e] hover:bg-slate-50"
          }`}
        >
          <FontAwesomeIcon icon={faTrafficLight} className="text-sm" />
        </button>

        {onFitAll && (
          <button
            type="button"
            onClick={onFitAll}
            title="Fit All Markers"
            className="w-10 h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-[#004c9e] hover:bg-slate-50 transition"
          >
            <FontAwesomeIcon icon={faCompressArrowsAlt} className="text-sm" />
          </button>
        )}
      </div>
    </>
  );
}

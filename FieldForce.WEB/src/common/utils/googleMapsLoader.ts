import { apiRequest } from "../../api/httpClient";
import type { ApiStatusResponse } from "../../api/services/authService";
import { API_CONFIG, API_ENDPOINTS } from "../config/api.config";

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    google?: any;
    gm_authFailure?: () => void;
  }
}

let cachedApiKey: string | null = null;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let mapsLoadPromise: Promise<any> | null = null;
let loadedKey: string | null = null;

/**
 * Resolves the Google Maps API key from an explicit override, runtime config.json,
 * or the backend MapRoute/GetGoogleApiKey endpoint.
 */
export async function resolveGoogleApiKey(explicitKey?: string): Promise<string> {
  const direct = (explicitKey || "").trim();
  if (direct) {
    cachedApiKey = direct;
    return direct;
  }

  const fromConfig = (API_CONFIG.GOOGLE_API_KEY || "").trim();
  if (fromConfig) {
    cachedApiKey = fromConfig;
    return fromConfig;
  }

  if (cachedApiKey) {
    return cachedApiKey;
  }

  try {
    const res = await apiRequest<ApiStatusResponse<string>>(
      API_ENDPOINTS.MAP_ROUTE_GOOGLE_API_KEY
    );
    const key = typeof res?.data === "string" ? res.data.trim() : "";
    if (key) {
      cachedApiKey = key;
      return key;
    }
  } catch {
    // Fallback handled by callers when empty key is returned
  }

  return "";
}

/**
 * Dynamically loads the Google Maps JavaScript API script once and resolves with `window.google.maps`.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function loadGoogleMaps(apiKey: string): Promise<any> {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    return Promise.reject(new Error("Google API key is missing."));
  }

  if (window.google?.maps && loadedKey === cleanKey) {
    return Promise.resolve(window.google.maps);
  }

  if (mapsLoadPromise && loadedKey === cleanKey) {
    return mapsLoadPromise;
  }

  loadedKey = cleanKey;
  mapsLoadPromise = new Promise((resolve, reject) => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-google-maps-loader="true"]'
    );
    if (existingScript) {
      existingScript.remove();
    }

    const prevAuthFailure = window.gm_authFailure;
    window.gm_authFailure = () => {
      prevAuthFailure?.();
      mapsLoadPromise = null;
      reject(new Error("Google Maps authentication failed. Please check GoogleApiKey."));
    };

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(cleanKey)}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.dataset.googleMapsLoader = "true";

    script.onload = () => {
      if (window.google?.maps) {
        resolve(window.google.maps);
      } else {
        mapsLoadPromise = null;
        reject(new Error("Google Maps loaded without google.maps namespace."));
      }
    };

    script.onerror = () => {
      mapsLoadPromise = null;
      reject(new Error("Failed to load Google Maps JavaScript API."));
    };

    document.head.appendChild(script);
  });

  return mapsLoadPromise;
}

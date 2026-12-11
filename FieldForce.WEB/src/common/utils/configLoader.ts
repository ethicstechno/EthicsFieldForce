export interface AuthConfig {
  SHOW_WELCOME?: boolean;
  WELCOME_TITLE_PREFIX?: string;
  WELCOME_TITLE_HIGHLIGHT?: string;
  WELCOME_SUBTITLE?: string;
  SHOW_POWERED_BY?: boolean;
  POWERED_BY_TEXT?: string;
  COMPANY_NAME?: string;
  COMPANY_URL?: string;
}

export interface AppConfig {
  BASE_URL: string;
  TIMEOUT: number;
  ENV: string;
  APP_VERSION: string;
  HERO_SLIDER_TIME?: number;
  AttachmentFileSize?: number;
  GOOGLE_API_KEY?: string;
  AUTH?: AuthConfig;
  SHOW_WELCOME?: boolean;
  WELCOME_TITLE_PREFIX?: string;
  WELCOME_TITLE_HIGHLIGHT?: string;
  WELCOME_SUBTITLE?: string;
  SHOW_POWERED_BY?: boolean;
  POWERED_BY_TEXT?: string;
  COMPANY_NAME?: string;
  COMPANY_URL?: string;
}

export const STATIC_APP_VERSION = "V.1.0.0.0";

const getDefaultBaseUrl = (): string => {
  if (import.meta.env.VITE_API_BASE_URL) {
    return import.meta.env.VITE_API_BASE_URL;
  }
  if (typeof window !== "undefined" && window.location) {
    if (window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1") {
      return window.location.origin;
    }
  }
  return "http://localhost:5017";
};

const DEFAULT_CONFIG: AppConfig = {
  BASE_URL: getDefaultBaseUrl(),
  TIMEOUT: 30000,
  ENV: typeof window !== "undefined" && window.location && window.location.hostname !== "localhost" && window.location.hostname !== "127.0.0.1" ? "production" : "development",
  APP_VERSION: STATIC_APP_VERSION,
  HERO_SLIDER_TIME: 3000,
  AttachmentFileSize: 25,
  AUTH: {
    SHOW_WELCOME: true,
    WELCOME_TITLE_PREFIX: "Welcome to ",
    WELCOME_TITLE_HIGHLIGHT: "iConnect",
    WELCOME_SUBTITLE: "Please enter your credentials to continue",
    SHOW_POWERED_BY: true,
    POWERED_BY_TEXT: "Powered by",
    COMPANY_NAME: "Ethics Techno Solutions",
    COMPANY_URL: "https://ethicstechno.com/",
  },
};

let config: AppConfig = { ...DEFAULT_CONFIG };

export const loadConfig = async (): Promise<AppConfig> => {
  try {
    const response = await fetch("/config.json?_t=" + Date.now(), {
      cache: "no-store",
      headers: {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
      },
    });
    if (response.ok) {
      const json = await response.json();
      config = {
        ...DEFAULT_CONFIG,
        ...json,
        APP_VERSION: STATIC_APP_VERSION,
      };
    } else {
      config = { ...DEFAULT_CONFIG };
    }

    // Also fetch live version.json with cache buster
    try {
      const vResponse = await fetch("/version.json?_t=" + Date.now(), {
        cache: "no-store",
        headers: {
          "Cache-Control": "no-cache, no-store, must-revalidate",
          Pragma: "no-cache",
        },
      });
      if (vResponse.ok) {
        const vJson = await vResponse.json();
        if (vJson?.version) {
          config.APP_VERSION = vJson.version;
        }
      }
    } catch {
      // ignore
    }
  } catch (err) {
    console.error("Failed to load /config.json, using default:", err);
    config = { ...DEFAULT_CONFIG };
  }

  // Initialize device ID in background without blocking app render
  initDeviceId().catch((err) => {
    console.error("Failed to initialize device ID:", err);
  });

  return config;
};

export const getConfig = (): AppConfig => config || DEFAULT_CONFIG;

export const getLocalIpAddress = (): Promise<string> => {
  return new Promise((resolve) => {
    try {
      const pc = new RTCPeerConnection({ iceServers: [] });
      pc.createDataChannel("");
      pc.createOffer().then((offer) => pc.setLocalDescription(offer)).catch(() => resolve("192.168.1.23"));
      let resolved = false;

      pc.onicecandidate = (ice) => {
        if (!ice || !ice.candidate || !ice.candidate.candidate) {
          if (!resolved) resolve("192.168.1.23");
          return;
        }
        const ipMatch = /([0-9]{1,3}(\.[0-9]{1,3}){3})/.exec(ice.candidate.candidate);
        if (ipMatch && ipMatch[1] && !ipMatch[1].startsWith("127.")) {
          resolved = true;
          try { pc.close(); } catch { }
          resolve(ipMatch[1]);
        }
      };


      setTimeout(() => {
        if (!resolved) {
          try { pc.close(); } catch { }
          resolve("0.0.0.0");
        }
      }, 800);
    } catch {
      resolve("0.0.0.0");
    }
  });
};

export const getPublicIpAddress = async (): Promise<string> => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1200);
    const res = await fetch("https://api.ipify.org?format=json", {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    const data = await res.json();
    return data.ip || "0.0.0.0";
  } catch {
    return "0.0.0.0";
  }
};

export const initDeviceId = async (): Promise<string> => {
  const localIp = await getLocalIpAddress();
  const publicIp = await getPublicIpAddress();
  const deviceIdStr = `(${localIp})-(${publicIp})`;
  localStorage.setItem("ec_device_id", deviceIdStr);
  return deviceIdStr;
};

export const getDeviceName = (): string => {
  try {
    const storedDeviceId = localStorage.getItem("ec_device_id");
    if (storedDeviceId) return storedDeviceId;

    const rawUser = localStorage.getItem("ec_user");
    if (rawUser) {
      const parsed = JSON.parse(rawUser);
      if (parsed.deviceId) return parsed.deviceId;
      if (parsed.ipAddress) return parsed.ipAddress;
    }
  } catch {
    // fallback
  }
  return "(0.0.0.0)-(0.0.0.0)";
};
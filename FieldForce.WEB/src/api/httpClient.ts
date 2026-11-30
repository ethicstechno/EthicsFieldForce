import { API_CONFIG } from "../common/config/api.config";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  method?: HttpMethod;
  body?: unknown;
  headers?: Record<string, string>;
  skipAuth?: boolean;
  timeout?: number;
  signal?: AbortSignal;
}

export interface ApiError {
  status: number;
  message: string;
  errorCode?: string | null;
}

const TOKEN_KEY = "ff_access_token";

export const sessionEvents = new EventTarget();

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => {
    localStorage.setItem(TOKEN_KEY, token);
    sessionEvents.dispatchEvent(new CustomEvent("token-changed", { detail: token }));
  },
  remove: (): void => {
    localStorage.removeItem(TOKEN_KEY);
    sessionEvents.dispatchEvent(new CustomEvent("token-changed", { detail: null }));
  },
};

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestOptions = {}
): Promise<T> {
  const { method = "GET", body, headers = {}, skipAuth = false, timeout = API_CONFIG.timeoutMs, signal } = options;

  const url = endpoint.startsWith("http")
    ? endpoint
    : `${API_CONFIG.baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;

  const requestHeaders: Record<string, string> = {
    ...headers,
  };

  if (!(body instanceof FormData) && !requestHeaders["Content-Type"]) {
    requestHeaders["Content-Type"] = "application/json";
  }

  if (!skipAuth) {
    const token = tokenStorage.get();
    if (token) {
      requestHeaders["Authorization"] = `Bearer ${token}`;
    }
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  if (signal) {
    signal.addEventListener("abort", () => controller.abort(), { once: true });
  }

  try {
    const response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    clearTimeout(timer);

    if (response.status === 401) {
      tokenStorage.remove();
      sessionEvents.dispatchEvent(new CustomEvent("session-expired"));
      throw { status: 401, message: "SESSION_EXPIRED" } as ApiError;
    }

    const contentType = response.headers.get("content-type") || "";
    const data = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      throw {
        status: response.status,
        message: typeof data === "object" && data?.message ? data.message : "Request failed",
      } as ApiError;
    }

    return data as T;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

export const httpClient = {
  get: <T = unknown>(endpoint: string, options?: Omit<RequestOptions, "method">) =>
    apiRequest<T>(endpoint, { ...options, method: "GET" }),
  post: <T = unknown>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(endpoint, { ...options, method: "POST", body }),
  put: <T = unknown>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(endpoint, { ...options, method: "PUT", body }),
  patch: <T = unknown>(endpoint: string, body?: unknown, options?: Omit<RequestOptions, "method" | "body">) =>
    apiRequest<T>(endpoint, { ...options, method: "PATCH", body }),
  delete: <T = unknown>(endpoint: string, options?: Omit<RequestOptions, "method">) =>
    apiRequest<T>(endpoint, { ...options, method: "DELETE" }),
};

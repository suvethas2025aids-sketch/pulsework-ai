const DEFAULT_API_BASE = "http://localhost:4000/api";

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE
)
  .trim()
  .replace(/\/+$/, "");

export class ApiError extends Error {
  constructor(message, { status = 500, code = "API_ERROR", details } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

/**
 * Shared fetch wrapper configured with `credentials: "include"`
 * so the browser automatically sends and stores HttpOnly JWT cookies.
 */
export async function apiRequest(path, { method = "GET", body, signal } = {}) {
  const url = `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  const headers = { Accept: "application/json" };

  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(url, {
    method,
    credentials: "include",
    headers,
    signal,
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  let payload = null;
  const contentType = res.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    payload = await res.json().catch(() => null);
  }

  if (!res.ok) {
    const errInfo = payload?.error ?? {};
    throw new ApiError(
      errInfo.message || `Request failed (${res.status} ${res.statusText})`,
      {
        status: res.status,
        code: errInfo.code || "API_ERROR",
        details: errInfo.details,
      }
    );
  }

  return payload;
}

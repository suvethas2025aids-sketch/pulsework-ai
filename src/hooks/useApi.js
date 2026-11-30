import { useState, useEffect } from "react";

const DEFAULT_TIMEOUT_MS = 10000;

function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function useApi(url, { timeoutMs = DEFAULT_TIMEOUT_MS } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(url));
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setData(null);
      setError(null);
      setLoading(false);
      return;
    }

    if (!isSafeHttpUrl(url)) {
      setData(null);
      setError("Invalid or unsupported API URL");
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeoutMs);

    setLoading(true);
    setError(null);

    fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error(`API error: ${res.status} ${res.statusText}`);
        }
        const contentType = res.headers.get("content-type") ?? "";
        if (contentType && !contentType.includes("application/json")) {
          throw new Error("Unexpected non-JSON response from API");
        }
        return res.json();
      })
      .then((json) => {
        if (!controller.signal.aborted) {
          setData(json);
        }
      })
      .catch((err) => {
        if (timedOut) {
          setError("Request timed out. Please try again.");
        } else if (err.name !== "AbortError" && !controller.signal.aborted) {
          setError(err.message || "Failed to fetch data");
        }
      })
      .finally(() => {
        clearTimeout(timeoutId);
        if (!controller.signal.aborted || timedOut) {
          setLoading(false);
        }
      });

    return () => {
      clearTimeout(timeoutId);
      controller.abort();
    };
  }, [url, timeoutMs]);

  return { data, loading, error };
}

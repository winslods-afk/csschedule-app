/* CS Schedule — frontend API client.
 *
 * Reads window.CS_API_CONFIG.baseUrl from config.js. When set, the app keeps state
 * in sync with the backend (every 5s poll + on every write). When NOT set, everything
 * falls back to localStorage — so the file still works standalone.
 */

window.CSApi = (() => {
  const POLL_MS = 5000;
  const TOKEN_KEY = "cs_api_token_v1";

  function baseUrl() {
    const u = window.CS_API_CONFIG?.baseUrl;
    return u ? u.replace(/\/+$/, "") : null;
  }
  function isEnabled() { return !!baseUrl(); }

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
  }
  function setToken(t) {
    try {
      if (t) localStorage.setItem(TOKEN_KEY, t);
      else localStorage.removeItem(TOKEN_KEY);
    } catch {}
  }

  async function req(path, opts = {}) {
    if (!isEnabled()) throw new Error("API not configured");
    const headers = { "content-type": "application/json", ...(opts.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(baseUrl() + path, { ...opts, headers });
    const text = await res.text();
    let body;
    try { body = text ? JSON.parse(text) : null; } catch { body = text; }
    if (!res.ok) {
      const err = new Error(body?.error || `HTTP ${res.status}`);
      err.status = res.status;
      err.body = body;
      throw err;
    }
    return body;
  }

  async function getState() {
    return req("/api/state", { method: "GET" });
  }

  async function putRoster(roster) {
    return req("/api/roster", { method: "PUT", body: JSON.stringify(roster) });
  }
  async function putWeekend(weekend) {
    return req("/api/weekend", { method: "PUT", body: JSON.stringify(weekend) });
  }
  async function putLeads(leads) {
    return req("/api/leads", { method: "PUT", body: JSON.stringify(leads) });
  }

  async function login(username, password) {
    const res = await req("/api/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    });
    if (res?.ok && res.token) setToken(res.token);
    return res;
  }
  function logout() { setToken(null); }
  function hasToken() { return !!getToken(); }

  /* React hook: keeps {roster, weekend, leads, version, status} live.
   * - On mount: fetch /api/state once.
   * - Every 5s: poll for version bump.
   * - Exposes setRoster / setWeekend / setLeads helpers that PUT + optimistically update.
   * - If API isn't configured, returns { enabled: false } and the rest of the app
   *   should use localStorage as before. */
  function useSharedState() {
    const { useState, useEffect, useRef, useCallback } = React;
    const enabled = isEnabled();

    const [data, setData] = useState({ roster: null, weekend: {}, leads: {}, version: null });
    const [status, setStatus] = useState(enabled ? "loading" : "disabled");
    const [error, setError] = useState(null);
    const [lastSync, setLastSync] = useState(null);
    const ver = useRef(null);

    const fetchNow = useCallback(async () => {
      if (!enabled) return;
      try {
        const next = await getState();
        if (next.version !== ver.current) {
          ver.current = next.version;
          setData({
            roster: next.roster,
            weekend: next.weekend || {},
            leads: next.leads || {},
            version: next.version,
          });
        }
        setLastSync(new Date());
        setError(null);
        setStatus("live");
      } catch (e) {
        setError(e.message || String(e));
        setStatus("error");
      }
    }, [enabled]);

    useEffect(() => {
      if (!enabled) return;
      fetchNow();
      const id = setInterval(fetchNow, POLL_MS);
      return () => clearInterval(id);
    }, [enabled, fetchNow]);

    /* Optimistic write helpers. Each one updates local state immediately and PUTs.
     * On error: reverts and shows status="error". */
    const writeWith = useCallback(async (key, putFn, nextValue) => {
      if (!enabled) return;
      const prev = data[key];
      setData(s => ({ ...s, [key]: nextValue }));
      try {
        const res = await putFn(nextValue);
        if (res?.version) ver.current = res.version;
        // Re-fetch quickly to pick up other clients' work
        setTimeout(fetchNow, 250);
      } catch (e) {
        setData(s => ({ ...s, [key]: prev }));
        setError("Save failed: " + (e.message || e));
        setStatus("error");
        throw e;
      }
    }, [data, enabled, fetchNow]);

    const setRoster  = (next) => writeWith("roster",  putRoster,  next);
    const setWeekend = (next) => writeWith("weekend", putWeekend, next);
    const setLeads   = (next) => writeWith("leads",   putLeads,   next);

    return {
      enabled,
      status,                       // "disabled" | "loading" | "live" | "error"
      error,
      lastSync,
      roster:  data.roster,
      weekend: data.weekend,
      leads:   data.leads,
      version: data.version,
      refresh: fetchNow,
      setRoster, setWeekend, setLeads,
    };
  }

  return {
    isEnabled,
    baseUrl,
    getState, putRoster, putWeekend, putLeads,
    login, logout, hasToken, getToken, setToken,
    useSharedState,
  };
})();

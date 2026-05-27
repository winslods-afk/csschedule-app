/* CS Schedule — Data connectors
 * Supports two modes:
 *   - "mock"     → static data baked into data.js
 *   - "workable" → calls a backend proxy that talks to Workable on your behalf
 *
 * Why a proxy?
 *   Workable's API requires a bearer token. Putting that token in client JS leaks it
 *   to anyone who opens DevTools, and Workable's API doesn't send CORS headers, so the
 *   browser would block the request anyway. Pattern: deploy a tiny server (Cloudflare
 *   Worker, Vercel function, Express route) that holds the Workable key and exposes
 *   a /timeoff endpoint. This dashboard hits THAT.
 *
 * Reference (Workable API):
 *   GET https://{subdomain}.workable.com/spi/v3/timeoff/requests?status=approved
 *   Authorization: Bearer <WORKABLE_TOKEN>
 *   → { time_off_requests: [{ id, employee:{full_name,id}, from, to, status,
 *                             time_off_policy:{name}, ... }] }
 *
 * Your proxy is expected to expose:
 *   GET  {proxyUrl}/timeoff   → returns the raw Workable JSON (or the mapped shape below)
 *   200 OK   { items: [{name, reason, from, to}] }   ← preferred
 *   or 200 OK { time_off_requests: [...] }            ← also accepted (we'll map it)
 */

window.CSConnector = (() => {
  const SETTINGS_KEY = "cs_connector_settings_v1";

  function defaults() {
    return {
      mode: "mock",       // "mock" | "workable"
      proxyUrl: "",       // e.g. https://cs-proxy.acme.dev/api/workable
      subdomain: "",      // informational only; your proxy already knows it
      token: "",          // optional bearer for YOUR proxy (not the Workable key)
    };
  }
  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return defaults();
      return { ...defaults(), ...JSON.parse(raw) };
    } catch { return defaults(); }
  }
  function saveSettings(s) {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  }

  // Workable response → our internal shape
  function mapWorkableTimeoff(json, opts = {}) {
    const list = json.time_off_requests || json.timeoff_requests || json.items || [];
    const mapped = list
      .filter(r => !r.status || /approved|active/i.test(r.status))
      .map(r => ({
        name: (r.employee?.full_name || r.name || r.full_name || "").trim(),
        reason: r.time_off_policy?.name || r.policy_name || r.reason || "Time Off",
        from:   r.from || r.start_date || r.starts_at,
        to:     r.to   || r.end_date   || r.ends_at,
        source: "workable",
      }))
      .filter(r => r.name && r.from && r.to);

    if (opts.from && opts.to) {
      return mapped.filter(r => r.to >= opts.from && r.from <= opts.to);
    }
    // Default: only entries covering today
    const today = todayIso();
    return mapped.filter(r => r.from <= today && today <= r.to);
  }

  function todayIso() {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  }

  function mockTimeOff(opts = {}) {
    const all = window.CS_DATA?.timeOff || [];
    const stamped = all.map(t => ({ ...t, source: "mock" }));

    if (opts.from && opts.to) {
      return stamped.filter(r => r.to >= opts.from && r.from <= opts.to);
    }

    // Default: covering today (use the anchored mock today, not real today)
    const today = window.CS_DATA?.meta?.today?.iso || todayIso();
    const fromMock = stamped.filter(r => r.from <= today && today <= r.to);
    if (fromMock.length) return fromMock;

    // Fallback: derive from people who are explicitly marked "off" in CS_DATA
    return (window.CS_DATA?.people || [])
      .filter(p => p.status === "off")
      .map(p => ({
        name: p.name,
        reason: p.reason || "Time Off",
        from: today, to: today,
        source: "mock",
      }));
  }

  async function fetchTimeOff(settings = loadSettings(), opts = {}) {
    if (settings.mode === "mock") {
      return { items: mockTimeOff(opts), source: "mock", at: new Date().toISOString() };
    }

    if (!settings.proxyUrl) {
      throw new Error("No proxy URL configured. Set one in Data Source settings.");
    }

    const url = new URL(settings.proxyUrl.replace(/\/$/, "") + "/timeoff");
    if (opts.from) url.searchParams.set("from", opts.from);
    if (opts.to)   url.searchParams.set("to",   opts.to);

    const headers = { "Accept": "application/json" };
    if (settings.token) headers["Authorization"] = "Bearer " + settings.token;

    const res = await fetch(url.toString(), { headers });
    if (!res.ok) {
      throw new Error(`Proxy responded ${res.status} ${res.statusText}`);
    }
    const json = await res.json();
    return {
      items: mapWorkableTimeoff(json, opts),
      source: "workable",
      at: new Date().toISOString(),
      raw: json,
    };
  }

  return { defaults, loadSettings, saveSettings, fetchTimeOff, mapWorkableTimeoff };
})();

/* CS Schedule — persistent store (theme + people overrides) */

window.CSStore = (() => {
  const PEOPLE_KEY = "cs_people_v1";
  const THEME_KEY  = "cs_theme_v1";

  // Default working hours, keyed by tz label (rough best-guess local 9–5)
  const DEFAULT_HOURS = "09:00–17:00";

  // Default weekend shift coverage windows in UTC (matches existing spreadsheet)
  //   APAC  00:00–08:00  (~05:30 IST start)
  //   EMEA  08:00–16:00  (~09:00 CET / 10:00 CEST start)
  //   LATAM 16:00–24:00  (~13:00 BRT start)
  //   L2    08:00–20:00  (broader coverage)
  const WEEKEND_DEFAULTS = {
    APAC:  { start: "00:00", end: "08:00" },
    EMEA:  { start: "08:00", end: "16:00" },
    LATAM: { start: "16:00", end: "24:00" },
  };
  const WEEKEND_FALLBACK = { start: "09:00", end: "17:00" };

  function defaultWeekendShift(p) {
    if (p.team === "L2") return { start: "08:00", end: "20:00" };
    return { ...(WEEKEND_DEFAULTS[p.region] || WEEKEND_FALLBACK) };
  }

  function withDefaults(p) {
    return {
      workableId: "",
      hours: DEFAULT_HOURS,
      weekendShift: defaultWeekendShift(p),
      ...p,
    };
  }

  function loadPeople() {
    try {
      const raw = localStorage.getItem(PEOPLE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(withDefaults);
      }
    } catch (e) {
      console.warn("Failed to load people override:", e);
    }
    return (window.CS_DATA?.people || []).map(withDefaults);
  }

  function savePeople(people) {
    try {
      localStorage.setItem(PEOPLE_KEY, JSON.stringify(people));
    } catch (e) {
      console.warn("Failed to save people:", e);
    }
  }

  function resetPeople() {
    localStorage.removeItem(PEOPLE_KEY);
  }

  function loadTheme() {
    return localStorage.getItem(THEME_KEY) || "dark";
  }
  function saveTheme(t) {
    localStorage.setItem(THEME_KEY, t);
  }

  /* ── Weekend schedule selections ─────────────────────────── */
  const WEEKEND_KEY = "cs_weekend_signup_v1";
  const WEEKEND_SEED = {
    "2026-05-30__APAC":  "Aabid",
    "2026-05-30__EMEA":  "Omer",
    "2026-05-30__LATAM": "J.C.",
    "2026-05-30__L2":    "Tomas",
    "2026-05-31__APAC":  "Juhi",
    "2026-05-31__EMEA":  "Milena",
    "2026-05-31__LATAM": "Michael",
    "2026-05-31__L2":    "Tomas",
  };
  function loadWeekend() {
    try {
      const raw = localStorage.getItem(WEEKEND_KEY);
      if (!raw) return { ...WEEKEND_SEED };
      return { ...WEEKEND_SEED, ...JSON.parse(raw) };
    } catch { return { ...WEEKEND_SEED }; }
  }
  function saveWeekend(sel) {
    try { localStorage.setItem(WEEKEND_KEY, JSON.stringify(sel)); } catch {}
  }

  return {
    loadPeople, savePeople, resetPeople,
    loadTheme, saveTheme,
    loadWeekend, saveWeekend, WEEKEND_SEED,
    withDefaults,
  };
})();

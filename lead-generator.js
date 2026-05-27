/* CS Schedule — Daily-call leader history + generator.
 *
 * History (per-date assignments) lives in localStorage; seeded from CS_DATA.leadsHistory.
 * Generator picks a random eligible person per scope/date subject to:
 *   1. Person is working on that date (not in time-off list).
 *   2. Person did NOT lead any scope's call within the previous 3 calendar days.
 */

window.CSLeadHistory = (() => {
  const KEY = "cs_lead_history_v1";

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      const stored = raw ? JSON.parse(raw) : {};
      // Merge stored over seed so user edits win
      return { ...(window.CS_DATA?.leadsHistory || {}), ...stored };
    } catch {
      return { ...(window.CS_DATA?.leadsHistory || {}) };
    }
  }

  function save(history) {
    try {
      // Persist only the user diff vs seed — but for simplicity just persist everything.
      localStorage.setItem(KEY, JSON.stringify(history));
    } catch (e) {
      console.warn("Failed to save lead history:", e);
    }
  }

  function key(dateIso, scope) { return `${dateIso}__${scope}`; }

  function get(dateIso, scope, hist = load()) {
    return hist[key(dateIso, scope)] || null;
  }

  function set(dateIso, scope, name) {
    const h = load();
    h[key(dateIso, scope)] = name;
    save(h);
    return h;
  }

  function clear(dateIso, scope) {
    const h = load();
    delete h[key(dateIso, scope)];
    save(h);
    return h;
  }

  function reset() {
    try { localStorage.removeItem(KEY); } catch {}
  }

  return { load, save, get, set, clear, reset, key };
})();


window.CSLeadGen = (() => {
  const SCOPES = ["EMEA + APAC", "LATAM"];
  const SCOPE_REGIONS = {
    "EMEA + APAC": new Set(["EMEA", "APAC"]),
    "LATAM":       new Set(["LATAM"]),
  };

  function shiftDate(iso, days) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    dt.setUTCDate(dt.getUTCDate() + days);
    return dt.toISOString().slice(0, 10);
  }

  function isOff(person, dateIso, timeOff) {
    if (!timeOff || timeOff.length === 0) {
      // Fallback: rely on the static "status" field, which is anchored to today only.
      return person.status === "off";
    }
    return timeOff.some(t =>
      t.name === person.name && dateIso >= t.from && dateIso <= t.to
    );
  }

  function ledRecently(person, dateIso, history, days = 3) {
    for (let i = 1; i <= days; i++) {
      const prev = shiftDate(dateIso, -i);
      for (const scope of SCOPES) {
        if (history[`${prev}__${scope}`] === person.name) return true;
      }
    }
    return false;
  }

  function eligibleFor(scope, dateIso, people, timeOff, history) {
    const allowedRegions = SCOPE_REGIONS[scope];
    if (!allowedRegions) return [];
    return people.filter(p => {
      if (!allowedRegions.has(p.region)) return false;
      if (p.team !== "L1" && p.team !== "L2") return false; // only support tiers lead
      if (isOff(p, dateIso, timeOff)) return false;
      if (ledRecently(p, dateIso, history)) return false;
      return true;
    });
  }

  /* Returns { name, pool: [...names], reason: "ok"|"empty"|"empty_relaxed" }.
   * If strict eligibility is empty, relax the "led in 3 days" rule for that pick. */
  function pickLead(scope, dateIso, people, timeOff, history) {
    let pool = eligibleFor(scope, dateIso, people, timeOff, history);
    let reason = "ok";
    if (pool.length === 0) {
      // Relax: allow people who led recently but are still working
      const allowedRegions = SCOPE_REGIONS[scope];
      pool = people.filter(p =>
        allowedRegions?.has(p.region) &&
        (p.team === "L1" || p.team === "L2") &&
        !isOff(p, dateIso, timeOff)
      );
      reason = pool.length === 0 ? "empty" : "empty_relaxed";
    }
    if (pool.length === 0) return { name: null, pool: [], reason };
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return { name: pick.name, pool: pool.map(p => p.name), reason };
  }

  return {
    SCOPES,
    SCOPE_REGIONS,
    shiftDate,
    isOff,
    ledRecently,
    eligibleFor,
    pickLead,
  };
})();

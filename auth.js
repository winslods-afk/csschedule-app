/* CS Schedule — client-side admin gate.
 * Convenience guard only. For production, gate /admin behind real backend auth. */

window.CSAuth = (() => {
  const SESSION_KEY = "cs_admin_session_v1";

  function getConfig() {
    return window.CS_AUTH_CONFIG || {
      username: "admin",
      password: "admin",
      sessionTtlMinutes: 480,
    };
  }

  /* Login via backend API when configured; otherwise fall back to the local
   * client-side check using CS_AUTH_CONFIG. */
  async function login(username, password) {
    const cfg = getConfig();
    const u = (username || "").trim();
    const p = (password || "").trim();

    // Prefer the backend if it's configured
    if (window.CSApi?.isEnabled()) {
      try {
        const res = await window.CSApi.login(u, p);
        if (res?.ok) {
          const ttl = (res.expiresAt ? res.expiresAt - Date.now() : 0)
                   || (cfg.sessionTtlMinutes || 60) * 60 * 1000;
          const session = {
            username: u,
            signedInAt: Date.now(),
            expiresAt: Date.now() + ttl,
            via: "api",
          };
          try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch {}
          return { ok: true, session };
        }
        return { ok: false, error: res?.error || "Invalid username or password." };
      } catch (e) {
        // Network failed — fall through to local check so admin isn't locked out
        console.warn("API login failed, falling back to local check:", e);
      }
    }

    if (u === cfg.username && p === cfg.password) {
      const ttl = (cfg.sessionTtlMinutes || 60) * 60 * 1000;
      const session = {
        username: u,
        signedInAt: Date.now(),
        expiresAt: Date.now() + ttl,
        via: "local",
      };
      try { localStorage.setItem(SESSION_KEY, JSON.stringify(session)); } catch {}
      return { ok: true, session };
    }
    return { ok: false, error: "Invalid username or password." };
  }

  function logout() {
    try { localStorage.removeItem(SESSION_KEY); } catch {}
    window.CSApi?.logout?.();
  }

  function getSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      if (!s?.expiresAt || Date.now() > s.expiresAt) {
        logout();
        return null;
      }
      return s;
    } catch { return null; }
  }

  function isAuthed() { return getSession() !== null; }

  return { login, logout, getSession, isAuthed };
})();

/* CS Schedule — runtime config.
 *
 * ⚠️  Edit these when deploying. See backend/DEPLOY.md for the full setup.
 */

/* Backend API. When this is set, the app syncs all data (roster, weekend schedule,
 * lead history) across every browser. When empty, the app falls back to per-browser
 * localStorage and nothing is shared.
 *
 * Example:  baseUrl: "https://cs-schedule-api.your-username.workers.dev"
 */
window.CS_API_CONFIG = {
  baseUrl: "",
};

/* Admin credentials.
 *
 * Used as a fallback when CS_API_CONFIG.baseUrl is empty (or the backend is
 * unreachable). When the backend is configured, login goes through it instead
 * and the real password is the ADMIN_PASSWORD secret you set in Cloudflare,
 * NOT this file. Anyone can read this file via DevTools — don't put real
 * secrets here in production.
 */
window.CS_AUTH_CONFIG = {
  username: "admin",
  password: "admin",
  sessionTtlMinutes: 480, // 8 hours
};

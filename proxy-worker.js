// CS Schedule — Workable proxy
// Drop this into Cloudflare Workers, Vercel Edge, or a small Express server.
// Exposes GET /timeoff → forwards to Workable with your secret token attached.
//
// Required env vars / secrets:
//   WORKABLE_SUBDOMAIN  – e.g. "acme" (from https://acme.workable.com)
//   WORKABLE_TOKEN      – Workable API bearer token
// Optional:
//   PROXY_TOKEN         – if set, dashboard must send Authorization: Bearer <PROXY_TOKEN>
//   ALLOW_ORIGIN        – CORS origin, defaults to "*"

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const cors = {
      "access-control-allow-origin": env.ALLOW_ORIGIN || "*",
      "access-control-allow-headers": "authorization, content-type",
      "access-control-allow-methods": "GET, OPTIONS",
    };

    if (req.method === "OPTIONS") return new Response(null, { headers: cors });

    // Optional shared-secret check
    if (env.PROXY_TOKEN) {
      const auth = req.headers.get("authorization") || "";
      if (auth !== `Bearer ${env.PROXY_TOKEN}`) {
        return new Response("Unauthorized", { status: 401, headers: cors });
      }
    }

    if (url.pathname.endsWith("/timeoff")) {
      const upstream = await fetch(
        `https://${env.WORKABLE_SUBDOMAIN}.workable.com/spi/v3/timeoff/requests?status=approved&limit=200`,
        { headers: { Authorization: `Bearer ${env.WORKABLE_TOKEN}` } }
      );
      const body = await upstream.text();
      return new Response(body, {
        status: upstream.status,
        headers: { ...cors, "content-type": "application/json" },
      });
    }

    return new Response("Not found", { status: 404, headers: cors });
  },
};

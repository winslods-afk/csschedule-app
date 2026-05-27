# CS Schedule

Customer Support team scheduling dashboard. Open `CS Schedule.html` directly in a browser
and it works standalone (per-browser localStorage). For multi-user shared mode, deploy
the backend Worker — see below.

## Features

- **Daily Dashboard** — Who's working / away / leading the call today and tomorrow
- **Monthly Schedule** — Team-wide calendar, driven by Workable time-off
- **Weekend Schedule** — Pick coverage per Sat/Sun for each region + shift timeline
- **Admin** — Manage roster, Workable IDs, weekend shift hours, daily call leaders (login: `admin` / `admin`)
- **Workable integration** — Live time-off requests pulled through a proxy
- **Light + dark theme**
- **Daily call-leader generator** — random pick with eligibility rules

## Deploy

| Path | When to use | Time | Guide |
|---|---|---|---|
| Open the HTML file locally | Personal use, single browser | 0 min | Just open `CS Schedule.html` |
| Cloudflare Pages drag-drop | Share with team, no editing | 10 min | See [DEPLOY.md](./backend/DEPLOY.md) — section 2 |
| Manual `wrangler` CLI | Full backend, comfortable with terminal | 20 min | [DEPLOY.md](./backend/DEPLOY.md) |
| **Auto-deploy from GitHub** ⭐ | Full backend, no CLI fiddling after first push | 20 min | [DEPLOY-AUTO.md](./backend/DEPLOY-AUTO.md) |

## File layout

```
CS Schedule.html         entry point
config.js                runtime config (API URL, admin credentials)
data.js                  mock data (initial roster + multi-day time-off)
store.js                 localStorage cache layer
api.js                   backend API client + React hook
auth.js                  admin auth (uses backend when available)
connector.js             Workable time-off connector
lead-generator.js        random pick + eligibility rules
*.jsx                    React components for each page
styles.css               all styles, light + dark
backend/
  worker.js              Cloudflare Worker — the shared backend
  wrangler.toml          Cloudflare Workers config
  DEPLOY.md              manual deployment guide
  DEPLOY-AUTO.md         GitHub auto-deploy guide
.github/workflows/
  deploy-worker.yml      auto-deploy the backend on every push
```

## Stack

Frontend: React 18 via UMD + Babel standalone (no build step). Backend: Cloudflare Worker
(single file) + Cloudflare KV. Everything is plain HTML/JS/CSS — drop into any static host.

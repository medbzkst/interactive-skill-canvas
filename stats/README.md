# moe-stats

Cookie-free visit counter for moe-dataflow.com, on a Cloudflare Worker with a D1 database.

- `src/worker.js`: `POST /e` records a page view or event; `/` (or `/dash`) is the private dashboard; `/api` feeds it. Dashboard and API need the password stored in the `DASH_PASS` secret.
- Stored per event: time, page, event, label, country, network name (from Cloudflare), referrer host, device type, and a visitor code that is a daily-rotating salted hash. No IP addresses, no cookies.
- `site/assets/stats.js` sends the events. It only runs on moe-dataflow.com, honours Do Not Track and Global Privacy Control, and skips a browser that opened any page with `?nostats` (undo with `?stats`).

Deploy after changes:

```bash
cd stats && npx wrangler deploy
```

Change the dashboard password:

```bash
cd stats && npx wrangler secret put DASH_PASS
```

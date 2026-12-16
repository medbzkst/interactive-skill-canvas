// moe-stats: cookie-free visit counter for moe-dataflow.com.
// Stores country and network name from Cloudflare, never IP addresses.
import DASH from './dash.html';

const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|curl|wget|python|go-http|java\//i;
const EVENTS = new Set(['view', 'click', 'moe', 'moe_typed', 'expert', 'demo', 'depth', 'time']);
const cut = (s, n) => (typeof s === 'string' ? s.slice(0, n) : null);

async function vidFor(req, env, day) {
  const ip = req.headers.get('cf-connecting-ip') || '';
  const ua = req.headers.get('user-agent') || '';
  const data = new TextEncoder().encode(`${env.SALT}|${day}|${ip}|${ua}`);
  const h = new Uint8Array(await crypto.subtle.digest('SHA-256', data));
  return [...h.slice(0, 8)].map(b => b.toString(16).padStart(2, '0')).join('');
}

function device(ua) {
  if (/iPad|Tablet/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone/i.test(ua)) return 'mobile';
  return 'desktop';
}

async function collect(req, env) {
  const origins = (env.ALLOW_ORIGINS || '').split(',').map(s => s.trim());
  const origin = req.headers.get('origin') || '';
  const ua = req.headers.get('user-agent') || '';
  if (!origins.includes(origin) || BOT.test(ua)) return new Response(null, { status: 204 });
  let b;
  try {
    const txt = await req.text();
    if (txt.length > 2048) return new Response(null, { status: 204 });
    b = JSON.parse(txt);
  } catch { return new Response(null, { status: 204 }); }
  const path = cut(b.p, 120), ev = cut(b.e, 16);
  if (!path || path[0] !== '/' || !EVENTS.has(ev)) return new Response(null, { status: 204 });
  const now = Date.now(), day = new Date(now).toISOString().slice(0, 10);
  let ref = null;
  if (ev === 'view' && b.r) {
    try { const h = new URL(b.r).hostname.replace(/^www\./, ''); if (!h.endsWith('moe-dataflow.com')) ref = cut(h, 80); } catch {}
  }
  const cf = req.cf || {};
  await env.DB.prepare('INSERT INTO events (ts,day,vid,path,ev,label,country,org,ref,device) VALUES (?,?,?,?,?,?,?,?,?,?)')
    .bind(now, day, await vidFor(req, env, day), path, ev, cut(b.l, 80), cf.country || null, cut(cf.asOrganization, 100) || null, ref, device(ua))
    .run();
  return new Response(null, { status: 204 });
}

function authed(req, env) {
  const h = req.headers.get('authorization') || '';
  if (!env.DASH_PASS || !h.startsWith('Basic ')) return false;
  let pass = '';
  try { pass = atob(h.slice(6)).split(':').slice(1).join(':'); } catch { return false; }
  const a = new TextEncoder().encode(pass), b = new TextEncoder().encode(env.DASH_PASS);
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a[i] ^ b[i];
  return d === 0;
}

async function summary(env, days) {
  const since = new Date(Date.now() - (days - 1) * 864e5).toISOString().slice(0, 10);
  const q = (sql, ...a) => env.DB.prepare(sql).bind(since, ...a).all().then(r => r.results);
  const [totals, byDay, pages, countries, orgs, refs, events, depth, time, devices, journeys] = await Promise.all([
    q(`SELECT SUM(ev='view') views, COUNT(DISTINCT vid) visitors FROM events WHERE day>=?`),
    q(`SELECT day, SUM(ev='view') views, COUNT(DISTINCT vid) visitors FROM events WHERE day>=? GROUP BY day ORDER BY day`),
    q(`SELECT path, COUNT(*) views, COUNT(DISTINCT vid) visitors FROM events WHERE day>=? AND ev='view' GROUP BY path ORDER BY views DESC LIMIT 30`),
    q(`SELECT country, COUNT(DISTINCT vid) visitors FROM events WHERE day>=? GROUP BY country ORDER BY visitors DESC LIMIT 30`),
    q(`SELECT org, country, COUNT(DISTINCT vid) visitors, SUM(ev='view') views FROM events WHERE day>=? GROUP BY org, country ORDER BY visitors DESC, views DESC LIMIT 50`),
    q(`SELECT ref, COUNT(DISTINCT vid) visitors FROM events WHERE day>=? AND ev='view' AND ref IS NOT NULL GROUP BY ref ORDER BY visitors DESC LIMIT 20`),
    q(`SELECT ev, label, COUNT(*) n, COUNT(DISTINCT vid) visitors FROM events WHERE day>=? AND ev IN ('click','moe','moe_typed','expert','demo') GROUP BY ev, label ORDER BY n DESC LIMIT 80`),
    q(`SELECT path, COUNT(DISTINCT vid) visitors, COUNT(DISTINCT CASE WHEN label='100' THEN vid END) bottom FROM events WHERE day>=? AND ev='depth' GROUP BY path ORDER BY visitors DESC`),
    q(`SELECT path, ROUND(AVG(CAST(label AS INTEGER))) secs FROM events WHERE day>=? AND ev='time' GROUP BY path ORDER BY secs DESC`),
    q(`SELECT device, COUNT(DISTINCT vid) visitors FROM events WHERE day>=? GROUP BY device ORDER BY visitors DESC`),
    q(`SELECT vid, MIN(ts) first, MAX(org) org, MAX(country) country, MAX(ref) ref,
         GROUP_CONCAT(CASE WHEN ev='view' THEN path END, ' → ') pages,
         GROUP_CONCAT(CASE WHEN ev IN ('click','moe','expert') THEN label END, ' · ') actions
       FROM (SELECT * FROM events WHERE day>=? ORDER BY ts) GROUP BY vid, day ORDER BY first DESC LIMIT 60`),
  ]);
  return { days, since, totals: totals[0], byDay, pages, countries, orgs, refs, events, depth, time, devices, journeys };
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    if (url.pathname === '/e') {
      if (req.method === 'POST') return collect(req, env);
      return new Response(null, { status: 405 });
    }
    if (url.pathname === '/' || url.pathname === '/dash' || url.pathname === '/api') {
      if (!authed(req, env)) return new Response('Private', { status: 401, headers: { 'www-authenticate': 'Basic realm="moe-stats"' } });
      const headers = { 'cache-control': 'no-store', 'x-robots-tag': 'noindex' };
      if (url.pathname === '/api') {
        const days = Math.min(365, Math.max(1, parseInt(url.searchParams.get('days') || '30', 10) || 30));
        return Response.json(await summary(env, days), { headers });
      }
      return new Response(DASH, { headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } });
    }
    return new Response('Not found', { status: 404 });
  },
};

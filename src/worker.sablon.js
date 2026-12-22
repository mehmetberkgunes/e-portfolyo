// E-Portfolyo · Eğitimde Program Geliştirme — Cloudflare Worker
// Kitap sayfasını sunar; haftalık girdileri KV'de (bağlama adı: WEEKS) saklar.
// Yazmak için "x-edit-key" başlığı, Worker gizli değişkeni EDIT_KEY ile aynı olmalı.

const SEED = __SEED__;
const PAGE = __PAGE__;
const ID = /^w(0[1-9]|1[0-6])$/;

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

async function sameKey(a, b) {
  if (!a || !b) return false;
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  const u = new Uint8Array(x), v = new Uint8Array(y);
  let diff = 0;
  for (let i = 0; i < u.length; i++) diff |= u[i] ^ v[i];
  return diff === 0;
}

async function readAll(env) {
  const stored = await env.WEEKS.get("weeks", "json");
  return stored || SEED;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname.endsWith("/api/weeks")) {
      if (!env.WEEKS) return json({ error: "KV bağlaması (WEEKS) eksik" }, 500);
      const authed = await sameKey(request.headers.get("x-edit-key"), env.EDIT_KEY);

      if (request.method === "GET") {
        if (url.searchParams.has("check")) return authed ? json({ ok: true }) : json({ error: "yetkisiz" }, 401);
        return json(await readAll(env));
      }
      if (!authed) return json({ error: "yetkisiz" }, 401);

      let body;
      try { body = await request.json(); } catch { return json({ error: "geçersiz istek" }, 400); }
      if (!body || !ID.test(body.id || "")) return json({ error: "geçersiz hafta" }, 400);
      const all = await readAll(env);

      if (request.method === "PUT") {
        const d = body.doc || {};
        const doc = {
          num: String(d.num || body.id.slice(1)),
          title: String(d.title || "").slice(0, 300),
          focus: Array.isArray(d.focus) ? d.focus.map(String).slice(0, 20) : [],
          body: String(d.body || ""),
          updatedAt: Date.now(),
        };
        if (doc.body.length > 200000) return json({ error: "metin çok uzun" }, 413);
        all[body.id] = doc;
        await env.WEEKS.put("weeks", JSON.stringify(all));
        await env.WEEKS.put("yedek-" + new Date().toISOString().slice(0, 10), JSON.stringify(all));
        return json({ ok: true });
      }
      if (request.method === "DELETE") {
        delete all[body.id];
        await env.WEEKS.put("weeks", JSON.stringify(all));
        return json({ ok: true });
      }
      return json({ error: "desteklenmiyor" }, 405);
    }

    return new Response(PAGE, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-cache",
        "x-robots-tag": "noindex",
        "x-content-type-options": "nosniff",
        "referrer-policy": "strict-origin-when-cross-origin",
      },
    });
  },
};

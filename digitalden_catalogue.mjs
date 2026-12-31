/* digitalden_catalogue.mjs — live Digital Den product lookup + quote builder for the
   Adalia voice desk.

   The catalogue API is the real storefront (https://digitalden.altovexgl.co.ke/api/shop).
   We cache the product list for 10 minutes so a judge calling at 3 a.m. is fast and
   we do not hammer the shop. Every price we say comes from the API, never a number
   invented in the script. */

const CATALOGUE_TTL_MS = 10 * 60 * 1000;
let cache = { at: 0, products: null };

export function categoryOf(p) {
  return String((p && (p.category || p.category_name)) || "").toLowerCase();
}

export async function loadCatalogue(base) {
  const now = Date.now();
  if (cache.products && now - cache.at < CATALOGUE_TTL_MS) return cache.products;
  const url = (base || "https://digitalden.altovexgl.co.ke").replace(/\/$/, "") +
    "/api/shop/products?limit=500";
  try {
    const res = await fetch(url, { headers: { accept: "application/json" } });
    if (!res.ok) throw new Error("catalogue HTTP " + res.status);
    const data = await res.json();
    const list = Array.isArray(data) ? data : (data.products || data.items || []);
    if (!list.length) throw new Error("catalogue empty");
    cache = { at: now, products: list };
    return list;
  } catch (e) {
    if (cache.products) return cache.products;          // serve stale rather than fail
    return [];
  }
}

const STOP = new Set(["a","an","the","for","of","in","to","and","or","with","my","our","i",
  "need","want","looking","lookingfor","about","please","can","you","get","me","is","are",
  "some","good","best","how","much","does","cost","price"]);

function tokens(s) {
  return String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/)
    .filter((w) => w.length > 2 && !STOP.has(w));
}

export function searchCatalogue(products, query, limit = 3) {
  const q = tokens(query);
  if (!q.length) return [];
  const phrase = String(query || "").toLowerCase().trim();
  const scored = [];
  for (const p of products || []) {
    const name = String(p.name || "").toLowerCase();
    const cat = categoryOf(p);
    const desc = String(p.description || "").toLowerCase();
    let score = 0;
    // exact phrase in the name beats scattered tokens
    if (phrase && name.includes(phrase)) score += 40;
    // each token found in the NAME is worth far more than one found in the description:
    // "commercial refrigerator" must beat a domestic fridge that happens to say refrigerator.
    for (const t of q) {
      if (name.includes(t)) score += 12;
      else if (cat.includes(t)) score += 4;
      else if (desc.includes(t)) score += 1;
    }
    // every query token must appear somewhere, else rank last (avoid tenuous hits)
    const all = q.every((t) => name.includes(t) || cat.includes(t) || desc.includes(t));
    if (!all) score *= 0.25;
    // a priced product is more useful on a call than an unpriced one
    if (score > 0 && !p.price_kes) score *= 0.6;
    if (score > 0) scored.push({ p, score });
  }
  scored.sort((a, b) => b.score - a.score || (a.p.price_kes || 0) - (b.p.price_kes || 0));
  return scored.slice(0, limit).map((s) => s.p);
}

export function kes(n) {
  const v = Number(n || 0);
  return "KES " + v.toLocaleString("en-KE");
}

// one spoken line per product, short enough for TTS
export function speakOption(p, i) {
  const price = p.price_kes ? " at " + kes(p.price_kes) : "";
  const brand = p.brand ? ", " + p.brand : "";
  return (i === 0 ? "" : "Or ") + p.name + brand + price;
}

export function quoteLines(items) {
  const rows = items.map((p, i) => ({
    line: i + 1, slug: p.slug || "", name: p.name, brand: p.brand || "",
    price_kes: Number(p.price_kes || 0),
  }));
  const total = rows.reduce((s, r) => s + r.price_kes, 0);
  return { rows, total_kes: total };
}

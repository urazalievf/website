#!/usr/bin/env node
// Builds data/live.json from public sources that a browser can't read
// directly (no CORS). Runs in the Pages deploy, every 6 hours, and
// locally with `npm run live`. Never fails the deploy: a source that
// errors keeps the values from the copy already on the live site.
//
// Sources:
//   Goodreads: the official "custom widget" endpoint Goodreads offers for
//   personal sites (currently-reading and read shelves).

import { mkdirSync, writeFileSync } from "node:fs";

const OUT = "data/live.json";
const LIVE_COPY = "https://feruzurazaliev.com/data/live.json";
const UA = "feruzurazaliev.com site build (+https://feruzurazaliev.com)";
const GR_ID = "139614506";

const get = (url) => fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(15000) })
  .then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.text(); });

// The widget is JavaScript: `var widget_code = '<escaped html>'`. Read the
// string literal by hand; never evaluate remote code.
function widgetHtml(js) {
  const start = js.indexOf("var widget_code = '");
  if (start < 0) return "";
  let out = "";
  for (let i = start + 19; i < js.length; i++) {
    const ch = js[i];
    if (ch === "\\") {
      const n = js[i + 1];
      if (n === "u") { out += String.fromCharCode(parseInt(js.slice(i + 2, i + 6), 16)); i += 5; }
      else { out += n === "n" ? "\n" : n; i++; }
      continue;
    }
    if (ch === "'") break;
    out += ch;
  }
  return out;
}

// One pass, so "&amp;quot;" becomes "&quot;" and not a quote.
const ENTITIES = { amp: "&", quot: '"', "#39": "'", lt: "<", gt: ">" };
const decode = (s) => s.replace(/&(amp|quot|#39|lt|gt);/g, (_, e) => ENTITIES[e]).trim();
const STARS = { "it was amazing": 5, "really liked it": 4, "liked it": 3, "it was ok": 2, "did not like it": 1 };

function parseShelf(html) {
  return html.split("gr_custom_each_container_").slice(1).map((row) => {
    const title = (row.match(/gr_custom_title_[^"]*">\s*<a[^>]*>([^<]+)<\/a>/) || [])[1];
    const author = (row.match(/gr_custom_author_[^"]*">\s*by\s*<a[^>]*>([^<]+)<\/a>/) || [])[1];
    const img = (row.match(/<img[^>]*src="([^"]+\/books\/[^"]+)"/) || [])[1] || "";
    const cover = img.replace(/\._S[XY]\d+_/, "");
    const bookId = (cover.match(/\/(\d+)\.(?:jpg|png)/) || [])[1];
    const stars = (row.match(/staticStars[^"]*" title="([^"]+)"/) || [])[1];
    return {
      title: title ? decode(title).replace(/\s*\(.*?\)\s*$/, "") : "",
      author: author ? decode(author) : "",
      cover,
      href: bookId ? `https://www.goodreads.com/book/show/${bookId}` : `https://www.goodreads.com/user/show/${GR_ID}`,
      rating: stars ? (STARS[stars.toLowerCase()] || 0) : 0,
    };
  }).filter((b) => b.title);
}

const widgetUrl = (shelf, n, sort) =>
  `https://www.goodreads.com/review/custom_widget/${GR_ID}.Feruz%27s%20bookshelf%3A%20${shelf}` +
  `?cover_position=left&cover_size=medium&num_books=${n}&order=d&shelf=${shelf}&show_author=1&show_cover=1` +
  `&show_rating=1&show_review=1&show_tags=0&show_title=1&sort=${sort}&widget_bg_transparent=&widget_border_width=1` +
  `&widget_id=fu_${shelf.replace(/-/g, "_")}&widget_text_color=000000&widget_title_size=medium&widget_width=medium`;

async function goodreads() {
  const reading = parseShelf(widgetHtml(await get(widgetUrl("currently-reading", 6, "date_added"))));
  const read = parseShelf(widgetHtml(await get(widgetUrl("read", 100, "date_read"))));
  if (!reading.length && !read.length) throw new Error("goodreads: empty shelves");
  return { ok: true, reading, read: read.slice(0, 12), readCount: read.length };
}

const previous = await get(LIVE_COPY).then(JSON.parse).catch(() => ({}));
const [gr] = await Promise.allSettled([goodreads()]);
const live = {
  fetchedAt: new Date().toISOString(),
  goodreads: gr.status === "fulfilled" ? { ...gr.value, fetchedAt: new Date().toISOString() } : (previous.goodreads || { ok: false }),
};
if (gr.status === "rejected") console.warn("goodreads:", gr.reason?.message || gr.reason);

mkdirSync("data", { recursive: true });
writeFileSync(OUT, JSON.stringify(live, null, 2) + "\n");
console.log(`wrote ${OUT}: ${live.goodreads.reading?.length ?? 0} reading, ${live.goodreads.readCount ?? 0} read`);

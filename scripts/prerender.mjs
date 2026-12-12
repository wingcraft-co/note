// vite build 뒤에 실행: dist/index.html(해시 붙은 CSS·JS가 들어간 템플릿)로 노트마다 정적 HTML을 만듭니다.
// 결과: dist/index.html(목록), dist/<slug>/index.html, dist/sitemap.xml, dist/robots.txt
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { notes } from "../content/notes/index.mjs";
import { fillTemplate, renderIndex, renderNote } from "../lib/render.mjs";
import { siteSettings } from "../lib/site.mjs";

const dist = new URL("../dist/", import.meta.url);
const site = siteSettings();
const template = await readFile(new URL("index.html", dist), "utf8");

const slugs = new Set();
for (const note of notes) {
  if (!/^[a-z0-9][a-z0-9-]*$/.test(note.slug)) throw new Error(`Bad slug: ${note.slug}`);
  if (["assets", "api", "og", "notes"].includes(note.slug) || slugs.has(note.slug)) throw new Error(`Reserved or duplicate slug: ${note.slug}`);
  slugs.add(note.slug);
  for (const c of note.cards.filter((c) => c.type === "image")) {
    if (!c.src?.startsWith("/") || !c.alt) throw new Error(`${note.slug}: image card needs an absolute src and alt`);
    if (!existsSync(new URL("." + c.src, dist))) throw new Error(`${note.slug}: missing image ${c.src} (public${c.src})`);
  }
  const og = `/og/${note.slug}.png`;
  const html = fillTemplate(template, renderNote(note, site, { ogImage: existsSync(new URL("." + og, dist)) ? og : undefined }));
  await mkdir(new URL(`${note.slug}/`, dist), { recursive: true });
  await writeFile(new URL(`${note.slug}/index.html`, dist), html);
  console.log(`  /${note.slug}/`);
}
await writeFile(new URL("index.html", dist), fillTemplate(template, renderIndex(notes, site)));

const urls = [{ loc: "/", lastmod: notes.map((n) => n.updated).sort().at(-1) }, ...notes.map((n) => ({ loc: `/${n.slug}/`, lastmod: n.updated }))];
await writeFile(
  new URL("sitemap.xml", dist),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${site.baseUrl}${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
await writeFile(new URL("robots.txt", dist), `User-agent: *\nAllow: /\n\nSitemap: ${site.baseUrl}/sitemap.xml\n`);
console.log(`prerendered ${notes.length} note(s) for ${site.baseUrl} (GA4 ${site.ga ? "on" : "off"}, Clarity ${site.clarity ? "on" : "off"})`);

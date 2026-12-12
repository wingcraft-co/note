// 노트 데이터(content/notes/*.mjs) → 정적 HTML 조각. 빌드(scripts/prerender.mjs)와 개발 서버(vite.config.mjs)가 같이 씁니다.
import { promos, promoOrder } from "../content/promos.mjs";
import { contentSecurityPolicy } from "./site.mjs";

const esc = (v) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const lines = (v) => esc(v).replace(/\n/g, "<br>");
// JSON-LD 안에서 </script> 탈출을 막습니다.
const jsonLd = (v) => JSON.stringify(v).replace(/</g, "\\u003c");

export function withUtm(url, campaign) {
  const u = new URL(url);
  u.searchParams.set("utm_source", "note");
  u.searchParams.set("utm_medium", "card");
  u.searchParams.set("utm_campaign", campaign);
  return u.href;
}

function linkButtons(links = []) {
  if (!links.length) return "";
  return `<div class="actions">${links
    .map(
      (l) =>
        `<a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener" data-event="outbound_click" data-label="${esc(l.event || l.href)}">${esc(l.label)} ↗</a>`,
    )
    .join("")}</div>`;
}

function promoCard(id, slug) {
  const p = promos[id];
  if (!p) throw new Error(`Unknown promo: ${id}`);
  return `<p class="kicker"><span class="ad">우리 서비스</span> ${esc(p.tag)}</p>
<h2 class="title">${lines(p.title)}</h2>
<p class="lead">${esc(p.body)}</p>
<div class="actions"><a class="btn btn--promo" href="${esc(withUtm(p.url, slug))}" target="_blank" rel="noopener" data-event="promo_click" data-label="${esc(id)}">${esc(p.cta)} →</a></div>
<p class="brand">${esc(p.name)} · ${esc(new URL(p.url).host)}</p>`;
}

function cardInner(card, note) {
  const kicker = card.kicker ? `<p class="kicker">${esc(card.kicker)}</p>` : "";
  const foot = card.foot ? `<p class="foot">${esc(card.foot)}</p>` : "";
  switch (card.type) {
    case "cover":
      return `${kicker}<h1 class="title title--xl">${lines(card.title)}</h1><p class="lead">${esc(card.lead)}</p>${card.cta ? `<div class="actions"><a class="btn btn--big" href="#code" data-event="cover_cta" data-label="code">${esc(card.cta)}</a></div>` : ""}<p class="updated">${esc(note.updated)} 업데이트</p>`;
    case "code": {
      const body = card.code
        ? `<div class="code" data-code>${esc(card.code)}</div><button class="btn btn--big" type="button" data-copy="${esc(card.code)}">코드 복사하기</button>`
        : `<div class="code code--empty">준비 중</div><p class="lead">코드를 곧 올릴게요.</p>`;
      return `${kicker}<h2 class="title">${esc(card.title)}</h2>${body}<p class="foot">${esc(card.note)}</p>${card.disclosure ? `<p class="disclosure">${esc(card.disclosure)}</p>` : ""}`;
    }
    case "steps":
      return `${kicker}<h2 class="title">${esc(card.title)}</h2><ol class="steps">${card.steps
        .map((s) => `<li><strong>${esc(s.title)}</strong><span>${esc(s.body)}</span></li>`)
        .join("")}</ol>${linkButtons(card.links)}${foot}`;
    case "list":
      return `${kicker}<h2 class="title">${esc(card.title)}</h2><ul class="list">${card.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>${linkButtons(card.links)}${foot}`;
    case "faq":
      return `${kicker}<h2 class="title">${esc(card.title)}</h2><dl class="faq">${card.items
        .map((i) => `<dt>${esc(i.q)}</dt><dd>${esc(i.a)}</dd>`)
        .join("")}</dl>`;
    case "image":
      // 스크린샷 카드: public/notes/<slug>/ 아래 파일. 개인정보(이름·이메일 등)는 가린 뒤 넣을 것.
      return `${kicker}<h2 class="title">${esc(card.title)}</h2><figure class="shot"><img src="${esc(card.src)}" alt="${esc(card.alt)}" loading="lazy" decoding="async"${card.width ? ` width="${card.width}" height="${card.height}"` : ""}>${card.caption ? `<figcaption>${esc(card.caption)}</figcaption>` : ""}</figure>${foot}`;
    case "promo":
      return promoCard(card.id, note.slug);
    default:
      throw new Error(`Unknown card type: ${card.type}`);
  }
}

// 노트 본문 카드 + 끝에 아직 안 나온 우리 서비스 카드를 붙입니다.
export function deckCards(note) {
  const used = new Set(note.cards.filter((c) => c.type === "promo").map((c) => c.id));
  return [...note.cards, ...promoOrder.filter((id) => !used.has(id)).map((id) => ({ type: "promo", id }))];
}

function themeStyle(t) {
  return `--bg:${t.bg};--fg:${t.fg};--accent:${t.accent};--soft:${t.soft}`;
}

function analyticsTags({ ga, clarity }) {
  let out = "";
  if (ga)
    out += `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga}"></script><script>window.dataLayer=window.dataLayer||[];window.gtag=function(){window.dataLayer.push(arguments)};gtag('js',new Date());gtag('config',${JSON.stringify(ga)},{page_location:location.origin+location.pathname});</script>`;
  if (clarity)
    out += `<script>window.clarity=window.clarity||function(){(window.clarity.q=window.clarity.q||[]).push(arguments)};(function(){var s=document.createElement('script');s.async=true;s.src='https://www.clarity.ms/tag/'+${JSON.stringify(clarity)};document.head.append(s)})();</script>`;
  return out;
}

function head({ site, title, description, path, ogImage, keywords, graph = [] }) {
  const url = site.baseUrl + path;
  return `<meta http-equiv="Content-Security-Policy" content="${esc(contentSecurityPolicy(site))}">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${keywords?.length ? `<meta name="keywords" content="${esc(keywords.join(", "))}">` : ""}
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:locale" content="ko_KR">
${ogImage ? `<meta property="og:image" content="${esc(site.baseUrl + ogImage)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">` : `<meta name="twitter:card" content="summary">`}
${site.naver ? `<meta name="naver-site-verification" content="${esc(site.naver)}">` : ""}
${graph.map((g) => `<script type="application/ld+json">${jsonLd(g)}</script>`).join("")}
${analyticsTags(site)}`;
}

export function renderNote(note, site, { ogImage } = {}) {
  const path = `/${note.slug}/`;
  const cards = deckCards(note);
  const total = cards.length;
  const faq = note.cards.find((c) => c.type === "faq");
  const graph = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: note.title,
      description: note.description,
      dateModified: note.updated,
      inLanguage: "ko-KR",
      mainEntityOfPage: site.baseUrl + path,
      ...(ogImage ? { image: site.baseUrl + ogImage } : {}),
      publisher: { "@type": "Organization", name: site.name, url: site.baseUrl + "/" },
    },
    ...(faq
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faq.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.a } })),
          },
        ]
      : []),
  ];
  const body = `<div class="page" style="${themeStyle(note.theme)}" data-note="${esc(note.slug)}">
<header class="topbar"><a class="logo" href="/">wingcraft <b>note</b></a><button class="share" type="button" data-share>공유</button></header>
<main class="deck">
${cards
  .map(
    (c, i) =>
      `<section class="card card--${c.type}"${c.type === "code" ? ' id="code"' : ""} aria-label="${i + 1} / ${total}"><span class="pager">${i + 1} / ${total}</span>${cardInner(c, note)}</section>`,
  )
  .join("\n")}
<footer class="sources"><ul>${note.sources.map((s) => `<li>${esc(s)}</li>`).join("")}</ul><p><a href="/">다른 노트 보기</a></p></footer>
</main>
<div class="toast" role="status" aria-live="polite" hidden></div>
</div>`;
  return { head: head({ site, title: note.title, description: note.description, path, ogImage, keywords: note.keywords, graph }), body };
}

export function renderIndex(notes, site) {
  const title = "wingcraft note — 지금 필요한 정보만 카드로";
  const description = "화제가 되는 이벤트·이슈를 빠르게 카드로 정리해 공유합니다.";
  const body = `<div class="page" style="${themeStyle({ bg: "#101114", fg: "#f3f4f6", accent: "#c6ff3d", soft: "#22252c" })}">
<header class="topbar"><a class="logo" href="/">wingcraft <b>note</b></a></header>
<main class="deck">
<section class="card card--cover"><p class="kicker">wingcraft note</p><h1 class="title title--xl">지금 필요한 정보만<br>카드로 빠르게</h1><p class="lead">${esc(description)}</p></section>
${notes
  .map(
    (n) =>
      `<a class="card card--link" href="/${esc(n.slug)}/" style="${themeStyle(n.theme)}"><p class="kicker">${esc(n.updated)}</p><h2 class="title">${esc(n.title)}</h2><p class="lead">${esc(n.description)}</p><span class="btn">카드 보기 →</span></a>`,
  )
  .join("\n")}
${promoOrder.map((id) => `<section class="card card--promo">${promoCard(id, "index")}</section>`).join("\n")}
</main>
</div>`;
  return { head: head({ site, title, description, path: "/" }), body };
}

export function fillTemplate(template, { head, body }) {
  if (!template.includes("<!--note:head-->") || !template.includes("<!--note:body-->")) throw new Error("template placeholders missing");
  return template.replace("<!--note:head-->", () => head).replace("<!--note:body-->", () => body);
}

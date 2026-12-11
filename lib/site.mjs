// 공개 빌드 설정. CI에서는 GitHub 저장소 Variables(Actions)로 들어옵니다. 비밀 값이 아니며 HTML에 그대로 박힙니다.
function optional(env, name, format) {
  const value = (env[name] || "").trim();
  if (value && !format.test(value)) throw new Error(`Invalid public setting: ${name}`);
  return value || undefined;
}

export function siteSettings(env = process.env) {
  const base = optional(env, "PUBLIC_BASE_URL", /^https?:\/\/[a-z0-9.-]+(:\d+)?$/i) || "https://note.wingcraft.co";
  return {
    name: "wingcraft note",
    baseUrl: base.replace(/\/$/, ""),
    ga: optional(env, "GA4_MEASUREMENT_ID", /^G-[A-Z0-9]+$/),
    clarity: optional(env, "CLARITY_PROJECT_ID", /^[a-z0-9]+$/i),
    naver: optional(env, "NAVER_SITE_VERIFICATION", /^[a-zA-Z0-9_-]+$/),
  };
}

// Cloudflare가 HTML에 넣는 Web Analytics 비콘까지 허용합니다(수집은 같은 도메인 /cdn-cgi/rum).
export function contentSecurityPolicy({ ga, clarity }) {
  const font = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/";
  const fontFiles = "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/woff2-dynamic-subset/";
  const gaCollect = ga ? " https://*.google-analytics.com https://analytics.google.com https://www.googletagmanager.com" : "";
  const replay = clarity ? " https://*.clarity.ms https://c.bing.com" : "";
  return [
    "default-src 'self'",
    "base-uri 'none'",
    "object-src 'none'",
    "form-action 'self'",
    `style-src 'self' 'unsafe-inline' ${font}pretendardvariable-dynamic-subset.min.css`,
    `font-src 'self' ${fontFiles}`,
    `img-src 'self' data:${gaCollect}${replay}`,
    `connect-src 'self'${gaCollect}${replay}`,
    `script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com/beacon.min.js/${ga ? " https://www.googletagmanager.com/gtag/js" : ""}${clarity ? " https://www.clarity.ms/tag/ https://scripts.clarity.ms/" : ""}`,
  ].join("; ");
}

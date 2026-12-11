import { readFile } from "node:fs/promises";
import { defineConfig } from "vite";
import { siteSettings } from "./lib/site.mjs";

// 개발 서버에서도 운영과 같은 경로(/, /<slug>/)로 노트를 보여 줍니다(노트 파일을 고치면 새로고침에 반영).
// 빌드는 index.html 하나를 번들링하고, scripts/prerender.mjs가 노트마다 HTML을 만듭니다.
function notePages() {
  return {
    name: "note-pages",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        try {
          const path = req.url.split("?")[0];
          const slug = path.replace(/^\/|\/$/g, "");
          const { notes } = await server.ssrLoadModule("/content/notes/index.mjs");
          const note = notes.find((n) => n.slug === slug);
          if (path !== "/" && path !== "/index.html" && !note) return next();
          if (note && !path.endsWith("/")) {
            res.writeHead(308, { Location: `/${slug}/` });
            return res.end();
          }
          const render = await server.ssrLoadModule("/lib/render.mjs");
          const site = siteSettings();
          const template = await readFile(new URL("./index.html", import.meta.url), "utf8");
          const html = render.fillTemplate(template, note ? render.renderNote(note, site) : render.renderIndex(notes, site));
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(await server.transformIndexHtml(path, html));
        } catch (err) {
          next(err);
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [notePages()],
  build: { assetsDir: "assets" },
});

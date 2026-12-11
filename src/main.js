import "./style.css";

const note = document.querySelector("[data-note]")?.dataset.note || "index";

// GA4 + Clarity 이벤트. 설정이 비어 있으면(gtag/clarity 없음) 조용히 넘어갑니다.
function track(name, params = {}) {
  window.gtag?.("event", name, { note, ...params });
  window.clarity?.("event", name);
}

const toastEl = document.querySelector(".toast");
let toastTimer;
function toast(text) {
  if (!toastEl) return;
  toastEl.textContent = text;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastEl.hidden = true), 2200);
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // 클립보드 권한이 없는 인앱 브라우저(카톡 등) 대비
    const ta = Object.assign(document.createElement("textarea"), { value: text, readOnly: true });
    ta.style.cssText = "position:fixed;opacity:0";
    document.body.append(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

document.addEventListener("click", async (e) => {
  const copy = e.target.closest("[data-copy]");
  if (copy) {
    const ok = await copyText(copy.dataset.copy);
    toast(ok ? `복사했어요: ${copy.dataset.copy}` : "길게 눌러 직접 복사해 주세요");
    if (ok) {
      copy.textContent = "복사 완료 ✓";
      setTimeout(() => (copy.textContent = "코드 복사하기"), 2000);
    }
    track("invite_code_copy", { ok });
    return;
  }
  const share = e.target.closest("[data-share]");
  if (share) {
    const data = { title: document.title, url: location.origin + location.pathname };
    if (navigator.share) {
      try {
        await navigator.share(data);
        track("share", { method: "native" });
      } catch {}
    } else if (await copyText(data.url)) {
      toast("링크를 복사했어요");
      track("share", { method: "copy" });
    }
    return;
  }
  const link = e.target.closest("a[data-event]");
  if (link) track(link.dataset.event, { label: link.dataset.label });
});

// 코드 칸을 눌러도 복사
document.querySelector("[data-code]")?.addEventListener("click", () => document.querySelector("[data-copy]")?.click());

// 몇 번째 카드까지 봤는지(스크롤 깊이 대신 카드 단위)
const seen = new Set();
const io = new IntersectionObserver(
  (entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      const idx = [...document.querySelectorAll(".card")].indexOf(en.target) + 1;
      if (!seen.has(idx)) {
        seen.add(idx);
        track("card_view", { card_index: idx, card_type: en.target.className.match(/card--(\w+)/)?.[1] });
      }
    }
  },
  { threshold: 0.6 },
);
document.querySelectorAll(".card").forEach((c) => io.observe(c));

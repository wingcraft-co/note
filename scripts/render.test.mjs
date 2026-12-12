import assert from "node:assert/strict";
import test from "node:test";
import { notes } from "../content/notes/index.mjs";
import { promoOrder } from "../content/promos.mjs";
import { deckCards, fillTemplate, renderNote, withUtm } from "../lib/render.mjs";
import { siteSettings } from "../lib/site.mjs";

const site = siteSettings({ GA4_MEASUREMENT_ID: "G-TEST123", CLARITY_PROJECT_ID: "abc123" });

test("every note renders with all promos exactly once", () => {
  for (const note of notes) {
    const promos = deckCards(note).filter((c) => c.type === "promo").map((c) => c.id);
    assert.deepEqual([...promos].sort(), [...promoOrder].sort(), note.slug);
    const { head, body } = renderNote(note, site);
    assert.match(head, /googletagmanager\.com\/gtag\/js\?id=G-TEST123/);
    assert.match(head, /clarity\.ms\/tag\//);
    assert.match(head, new RegExp(`<link rel="canonical" href="https://note\\.wingcraft\\.co/${note.slug}/">`));
    assert.match(body, /utm_source=note&amp;utm_medium=card&amp;utm_campaign=/);
  }
});

test("analytics tags are omitted when settings are empty", () => {
  const { head } = renderNote(notes[0], siteSettings({}));
  assert.doesNotMatch(head, /gtag|clarity/);
});

test("invalid public settings fail the build", () => {
  assert.throws(() => siteSettings({ GA4_MEASUREMENT_ID: "G-1'><script>" }));
  assert.throws(() => siteSettings({ CLARITY_PROJECT_ID: "a b" }));
});

test("content is escaped and invite code renders a copy button", () => {
  const note = { ...notes[0], title: "<x>", cards: [{ type: "code", title: "c", code: 'AB"<1', note: "n" }] };
  const { head, body } = renderNote(note, site);
  assert.match(head, /<title>&lt;x&gt;<\/title>/);
  assert.match(body, /data-copy="AB&quot;&lt;1"/);
  assert.doesNotMatch(body, /AB"<1/);
});

test("utm params and template filling", () => {
  assert.equal(withUtm("https://mealwiki.wingcraft.co/", "muse"), "https://mealwiki.wingcraft.co/?utm_source=note&utm_medium=card&utm_campaign=muse");
  assert.equal(fillTemplate("<!--note:head-->|<!--note:body-->", { head: "$&h", body: "b" }), "$&h|b");
  assert.throws(() => fillTemplate("<html>", { head: "", body: "" }));
});

test("image card renders lazy img with alt", () => {
  const note = { ...notes[0], cards: [{ type: "image", title: "t", src: "/notes/x/a.png", alt: "설정 화면", caption: "c" }] };
  const { body } = renderNote(note, site);
  assert.match(body, /<img src="\/notes\/x\/a\.png" alt="설정 화면" loading="lazy"/);
});

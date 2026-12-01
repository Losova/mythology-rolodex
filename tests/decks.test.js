import test from "node:test";
import assert from "node:assert/strict";
import {
  buildShareUrl,
  drawCards,
  drawSingleCard,
  makeSignature,
  parseImportedDecks,
  reconcileCards,
  resolveCardsFromQuery,
  slugify,
} from "../src/lib/decks.js";
import { formatPromptText } from "../src/lib/prompts.js";

const sampleDecks = {
  pantheon: [
    { id: "norse", name: "Norse", region: "Northern Europe", shortNote: "World tree." },
    { id: "yoruba", name: "Yoruba", region: "West Africa", shortNote: "Orisha and ritual." },
  ],
  figure: [
    { id: "loki", name: "Loki", trueOrigin: "Norse mythology", role: "Trickster", blurb: "Shapeshifter." },
    { id: "anansi", name: "Anansi", trueOrigin: "Akan folklore", role: "Trickster spider", blurb: "Storyteller." },
  ],
  period: [
    { id: "bronze-age", name: "Bronze Age", era: "3300-1200 BCE", blurb: "Palaces." },
    { id: "jazz-age", name: "Jazz Age", era: "1920s", blurb: "Nightclubs." },
  ],
  style: [
    { id: "ukiyo-e", name: "Ukiyo-e Woodblock Print", blurb: "Flat color." },
    { id: "art-deco", name: "Art Deco", blurb: "Geometric luxury." },
  ],
};

test("drawCards respects locked decks while redrawing unlocked decks", () => {
  const initial = {
    pantheon: sampleDecks.pantheon[0],
    figure: sampleDecks.figure[0],
    period: sampleDecks.period[0],
    style: sampleDecks.style[0],
  };

  const next = drawCards(sampleDecks, initial, { pantheon: true, style: true }, () => 0);

  assert.equal(next.pantheon.id, "norse");
  assert.equal(next.style.id, "ukiyo-e");
  assert.equal(next.figure.id, "anansi");
  assert.equal(next.period.id, "jazz-age");
});

test("drawSingleCard only changes the requested deck", () => {
  const initial = {
    pantheon: sampleDecks.pantheon[0],
    figure: sampleDecks.figure[0],
    period: sampleDecks.period[0],
    style: sampleDecks.style[0],
  };

  const next = drawSingleCard(sampleDecks, "figure", initial, () => 0);
  assert.equal(next.pantheon.id, "norse");
  assert.equal(next.figure.id, "anansi");
  assert.equal(next.period.id, "bronze-age");
  assert.equal(next.style.id, "ukiyo-e");
});

test("reconcileCards replaces only cards removed from the decks", () => {
  const spread = {
    pantheon: sampleDecks.pantheon[0],
    figure: { id: "deleted-custom", name: "Ghost", trueOrigin: "Custom" },
    period: sampleDecks.period[1],
    style: sampleDecks.style[0],
  };

  const reconciled = reconcileCards(spread, sampleDecks, () => 0);
  assert.equal(reconciled.pantheon.id, "norse");
  assert.equal(reconciled.period.id, "jazz-age");
  assert.equal(reconciled.style.id, "ukiyo-e");
  assert.notEqual(reconciled.figure.id, "deleted-custom");
});

test("share URL round-trips through resolveCardsFromQuery", () => {
  const spread = {
    pantheon: sampleDecks.pantheon[1],
    figure: sampleDecks.figure[1],
    period: sampleDecks.period[1],
    style: sampleDecks.style[1],
  };

  const share = buildShareUrl(spread, { href: "https://example.com/" });
  const parsed = new URL(share);
  const resolved = resolveCardsFromQuery(sampleDecks, parsed.search);

  assert.equal(makeSignature(resolved), makeSignature(spread));
});

test("parseImportedDecks validates JSON and skips duplicate IDs", () => {
  const payload = JSON.stringify({
    pantheons: [
      { id: "norse", name: "Norse Duplicate", region: "North", shortNote: "Dup" },
      { id: "inuit", name: "Inuit", region: "Arctic", shortNote: "Sea spirits." },
    ],
  });

  const result = parseImportedDecks(payload, sampleDecks);
  assert.equal(result.addedCount, 1);
  assert.equal(result.skippedCount, 1);
  assert.equal(result.additions.pantheon[0].id, "inuit");
});

test("slugify normalizes names into clean IDs", () => {
  assert.equal(slugify("The Morrigan's Crow!"), "the-morrigans-crow");
});

test("formatPromptText supports all three reading voices without extra spaces", () => {
  const spread = {
    pantheon: sampleDecks.pantheon[1],
    figure: sampleDecks.figure[1],
    period: sampleDecks.period[1],
    style: sampleDecks.style[1],
  };

  for (const mode of ["omen", "story", "visual"]) {
    const text = formatPromptText(spread, mode);
    assert.ok(text.includes("Anansi"));
    assert.ok(text.includes("Art Deco"));
    assert.equal(text.includes("  "), false);
  }
});

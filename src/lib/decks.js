import figures from "../data/figures.json";
import pantheons from "../data/pantheons.json";
import periods from "../data/periods.json";
import styleDeck from "../data/styles.json";

const baseDecks = {
  pantheon: pantheons,
  figure: figures,
  period: periods,
  style: styleDeck,
};

export const CUSTOM_DECKS_KEY = "mythology-rolodex:custom-decks:v1";

export const deckLabels = {
  pantheon: "Pantheons",
  figure: "Figures",
  period: "Periods",
  style: "Styles",
};

const exportDeckKeys = {
  pantheon: "pantheons",
  figure: "figures",
  period: "periods",
  style: "styles",
};

export const adminDeckFields = {
  pantheon: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "region", label: "Region", required: true },
    { name: "shortNote", label: "Short Note", type: "textarea", required: true },
  ],
  figure: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "trueOrigin", label: "True Origin", required: true },
    { name: "role", label: "Role", required: true },
    { name: "blurb", label: "Blurb", type: "textarea", required: true },
    { name: "tags", label: "Tags", hint: "Comma separated" },
  ],
  period: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "era", label: "Era", required: true },
    { name: "blurb", label: "Blurb", type: "textarea", required: true },
  ],
  style: [
    { name: "id", label: "ID", required: true },
    { name: "name", label: "Name", required: true },
    { name: "blurb", label: "Blurb", type: "textarea", required: true },
  ],
};

export const deckMeta = [
  {
    key: "pantheon",
    label: "Pantheon",
    code: "PTH",
    stamp: "FIELD / ORIGIN",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.region,
    getBody: (card) => card.shortNote,
  },
  {
    key: "figure",
    label: "Figure",
    code: "FIG",
    stamp: "ORIGIN / FILE",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.trueOrigin,
    getBody: (card) => card.blurb,
  },
  {
    key: "period",
    label: "Period",
    code: "PRD",
    stamp: "ERA / RANGE",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.era,
    getBody: (card) => card.blurb,
  },
  {
    key: "style",
    label: "Style",
    code: "STY",
    stamp: "FORM / NOTE",
    getTitle: (card) => card.name,
    getSubtitle: () => "Visual language",
    getBody: (card) => card.blurb,
  },
];

export function emptyCustomDecks() {
  return {
    pantheon: [],
    figure: [],
    period: [],
    style: [],
  };
}

function normalizeCustomDecks(value) {
  const fallback = emptyCustomDecks();
  if (!value || typeof value !== "object") {
    return fallback;
  }

  return Object.fromEntries(
    Object.keys(fallback).map((key) => [
      key,
      Array.isArray(value[key])
        ? value[key].filter((entry) => entry?.id && entry?.name)
        : [],
    ]),
  );
}

export function readCustomDecks() {
  if (typeof window === "undefined") {
    return emptyCustomDecks();
  }

  try {
    return normalizeCustomDecks(
      JSON.parse(window.localStorage.getItem(CUSTOM_DECKS_KEY) || "{}"),
    );
  } catch {
    return emptyCustomDecks();
  }
}

export function mergeDecks(customDecks) {
  return Object.fromEntries(
    Object.entries(baseDecks).map(([key, deck]) => [
      key,
      [...deck, ...(customDecks[key] || [])],
    ]),
  );
}

export function createBlankEntry(deckKey) {
  return Object.fromEntries(
    adminDeckFields[deckKey].map((field) => [field.name, ""]),
  );
}

export function prepareEntry(deckKey, values) {
  const entry = {};
  adminDeckFields[deckKey].forEach((field) => {
    if (field.name === "tags") {
      entry.tags = values.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean);
      return;
    }

    entry[field.name] = values[field.name].trim();
  });
  return entry;
}

export function exportCustomDecks(customDecks) {
  return JSON.stringify(
    Object.fromEntries(
      Object.entries(exportDeckKeys).map(([deckKey, exportKey]) => [
        exportKey,
        customDecks[deckKey] || [],
      ]),
    ),
    null,
    2,
  );
}

export function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function randomCard(deck, previousId) {
  if (deck.length <= 1) {
    return deck[0];
  }

  let next = deck[Math.floor(Math.random() * deck.length)];
  while (next.id === previousId) {
    next = deck[Math.floor(Math.random() * deck.length)];
  }
  return next;
}

export function drawCards(deckSource, current = {}) {
  return Object.fromEntries(
    Object.entries(deckSource).map(([key, deck]) => [
      key,
      randomCard(deck, current[key]?.id),
    ]),
  );
}

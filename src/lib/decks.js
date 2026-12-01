export const DECK_KEYS = ["pantheon", "figure", "period", "style"];

export const EXPORT_DECK_KEYS = {
  pantheon: "pantheons",
  figure: "figures",
  period: "periods",
  style: "styles",
};

export function emptyCustomDecks() {
  return {
    pantheon: [],
    figure: [],
    period: [],
    style: [],
  };
}

export function normalizeCustomDecks(value) {
  const fallback = emptyCustomDecks();
  if (!value || typeof value !== "object") {
    return fallback;
  }

  return Object.fromEntries(
    DECK_KEYS.map((key) => [
      key,
      Array.isArray(value[key])
        ? value[key].filter((entry) => entry?.id && entry?.name)
        : [],
    ]),
  );
}

export function mergeDecks(baseDecks, customDecks) {
  return Object.fromEntries(
    DECK_KEYS.map((key) => [
      key,
      [...(baseDecks[key] || []), ...(customDecks[key] || [])],
    ]),
  );
}

export function pickRandomCard(deck, previousId, rng = Math.random) {
  if (!deck || deck.length === 0) {
    return null;
  }
  if (deck.length === 1) {
    return deck[0];
  }

  let candidate = deck[Math.floor(rng() * deck.length)];
  let attempts = 0;
  while (candidate.id === previousId && attempts < 10) {
    candidate = deck[Math.floor(rng() * deck.length)];
    attempts += 1;
  }
  if (candidate.id === previousId) {
    return deck.find((card) => card.id !== previousId) || deck[0];
  }
  return candidate;
}

export function drawCards(decks, current = {}, locked = {}, rng = Math.random) {
  return Object.fromEntries(
    DECK_KEYS.map((key) => {
      if (locked[key] && current[key]) {
        return [key, current[key]];
      }
      return [key, pickRandomCard(decks[key], current[key]?.id, rng)];
    }),
  );
}

export function drawSingleCard(decks, deckKey, current = {}, rng = Math.random) {
  return {
    ...current,
    [deckKey]: pickRandomCard(decks[deckKey], current[deckKey]?.id, rng),
  };
}

// Replace only cards whose custom entry was deleted, preserving the rest of the spread.
export function reconcileCards(current, decks, rng = Math.random) {
  let changed = false;
  const next = { ...current };

  for (const key of DECK_KEYS) {
    const card = current[key];
    const stillExists =
      card && decks[key]?.some((item) => item.id === card.id);
    if (!stillExists) {
      next[key] = pickRandomCard(decks[key], card?.id, rng);
      changed = true;
    }
  }

  return changed ? next : current;
}

export function resolveCardsFromQuery(decks, search) {
  if (!search) {
    return null;
  }

  const params = new URLSearchParams(search);
  const resolved = {};
  let foundAny = false;

  for (const key of DECK_KEYS) {
    const id = params.get(key);
    if (!id) {
      continue;
    }
    const match = decks[key]?.find((card) => card.id === id);
    if (match) {
      resolved[key] = match;
      foundAny = true;
    }
  }

  if (!foundAny) {
    return null;
  }

  return Object.fromEntries(
    DECK_KEYS.map((key) => [key, resolved[key] || pickRandomCard(decks[key])]),
  );
}

export function buildShareUrl(cards, locationLike = window.location) {
  const url = new URL(locationLike.href);
  url.pathname = "/";
  url.hash = "";
  DECK_KEYS.forEach((key) => {
    if (cards[key]?.id) {
      url.searchParams.set(key, cards[key].id);
    }
  });
  return url.toString();
}

export function makeSignature(cards) {
  return DECK_KEYS.map((key) => cards[key]?.id || "").join("|");
}

export function snapshotCards(cards) {
  return {
    pantheon: {
      id: cards.pantheon.id,
      name: cards.pantheon.name,
      region: cards.pantheon.region,
    },
    figure: {
      id: cards.figure.id,
      name: cards.figure.name,
      trueOrigin: cards.figure.trueOrigin,
      role: cards.figure.role || "",
    },
    period: {
      id: cards.period.id,
      name: cards.period.name,
      era: cards.period.era,
    },
    style: {
      id: cards.style.id,
      name: cards.style.name,
    },
  };
}

export function slugify(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function createBlankEntry(fields) {
  return Object.fromEntries(fields.map((field) => [field.name, ""]));
}

export function prepareEntry(fields, values) {
  const entry = {};
  fields.forEach((field) => {
    const raw = values[field.name] ?? "";
    if (field.name === "tags") {
      entry.tags = Array.isArray(raw)
        ? raw.map((tag) => String(tag).trim()).filter(Boolean)
        : String(raw)
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean);
      return;
    }
    entry[field.name] = String(raw).trim();
  });
  return entry;
}

export function exportCustomDecks(customDecks) {
  return JSON.stringify(
    Object.fromEntries(
      Object.entries(EXPORT_DECK_KEYS).map(([deckKey, exportKey]) => [
        exportKey,
        customDecks[deckKey] || [],
      ]),
    ),
    null,
    2,
  );
}

export function parseImportedDecks(jsonText, combinedDecks) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { error: "Invalid JSON. Check for missing commas or quotes." };
  }

  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return { error: "Expected a JSON object with deck arrays (pantheons, figures, periods, styles)." };
  }

  const additions = emptyCustomDecks();
  let addedCount = 0;
  let skippedCount = 0;

  for (const deckKey of DECK_KEYS) {
    const exportKey = EXPORT_DECK_KEYS[deckKey];
    const incoming = parsed[exportKey] ?? parsed[deckKey];
    if (!Array.isArray(incoming)) {
      continue;
    }

    const existingIds = new Set((combinedDecks[deckKey] || []).map((item) => item.id));
    for (const raw of incoming) {
      if (!raw || typeof raw !== "object" || !raw.name) {
        skippedCount += 1;
        continue;
      }
      const id = slugify(raw.id || raw.name);
      if (!id || existingIds.has(id)) {
        skippedCount += 1;
        continue;
      }
      existingIds.add(id);
      additions[deckKey].push({ ...raw, id, name: String(raw.name).trim() });
      addedCount += 1;
    }
  }

  return { additions, addedCount, skippedCount };
}

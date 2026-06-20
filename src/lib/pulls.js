export const SAVED_PULLS_KEY = "mythology-rolodex:saved-pulls:v1";

export function makePrompt(cards) {
  return `An omen opens in the ${cards.pantheon.name} current. ${cards.figure.name}, born of ${cards.figure.trueOrigin}, walks through ${cards.period.name}. Tell what follows in ${cards.style.name}.`;
}

export function makeSignature(cards) {
  return [
    cards.pantheon.id,
    cards.figure.id,
    cards.period.id,
    cards.style.id,
  ].join("|");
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

export function readSavedPulls() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const parsed = JSON.parse(window.localStorage.getItem(SAVED_PULLS_KEY) || "[]");
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (pull) =>
        pull?.id &&
        pull?.signature &&
        pull?.prompt &&
        pull?.cards?.pantheon &&
        pull?.cards?.figure &&
        pull?.cards?.period &&
        pull?.cards?.style,
    );
  } catch {
    return [];
  }
}

export function formatSavedAt(savedAt) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(savedAt));
}

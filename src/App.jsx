import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BookMarked,
  Download,
  Plus,
  Settings,
  Shuffle,
  Sparkles,
  Star,
  Trash2,
  X,
} from "lucide-react";
import pantheons from "./data/pantheons.json";
import figures from "./data/figures.json";
import periods from "./data/periods.json";
import styles from "./data/styles.json";

const baseDecks = {
  pantheon: pantheons,
  figure: figures,
  period: periods,
  style: styles,
};

const SAVED_PULLS_KEY = "mythology-rolodex:saved-pulls:v1";
const CUSTOM_DECKS_KEY = "mythology-rolodex:custom-decks:v1";

const deckLabels = {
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

const adminDeckFields = {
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

function emptyCustomDecks() {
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
      Array.isArray(value[key]) ? value[key].filter((entry) => entry?.id && entry?.name) : [],
    ]),
  );
}

function readCustomDecks() {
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

function mergeDecks(customDecks) {
  return Object.fromEntries(
    Object.entries(baseDecks).map(([key, deck]) => [
      key,
      [...deck, ...(customDecks[key] || [])],
    ]),
  );
}

function getRoute() {
  if (typeof window === "undefined") {
    return "main";
  }

  return window.location.pathname === "/admin" ? "admin" : "main";
}

function slugify(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/['"]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function createBlankEntry(deckKey) {
  return Object.fromEntries(
    adminDeckFields[deckKey].map((field) => [field.name, ""]),
  );
}

function prepareEntry(deckKey, values) {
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

function exportCustomDecks(customDecks) {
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

const deckMeta = [
  {
    key: "pantheon",
    label: "Pantheon",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.region,
    getBody: (card) => card.shortNote,
  },
  {
    key: "figure",
    label: "Figure",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.trueOrigin,
    getBody: (card) => card.blurb,
  },
  {
    key: "period",
    label: "Period",
    getTitle: (card) => card.name,
    getSubtitle: (card) => card.era,
    getBody: (card) => card.blurb,
  },
  {
    key: "style",
    label: "Style",
    getTitle: (card) => card.name,
    getSubtitle: () => "Visual language",
    getBody: (card) => card.blurb,
  },
];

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

function drawCards(deckSource, current = {}) {
  return Object.fromEntries(
    Object.entries(deckSource).map(([key, deck]) => [
      key,
      randomCard(deck, current[key]?.id),
    ]),
  );
}

function makePrompt(cards) {
  return `An omen opens in the ${cards.pantheon.name} current. ${cards.figure.name}, born of ${cards.figure.trueOrigin}, walks through ${cards.period.name}. Tell what follows in ${cards.style.name}.`;
}

function makeSignature(cards) {
  return [
    cards.pantheon.id,
    cards.figure.id,
    cards.period.id,
    cards.style.id,
  ].join("|");
}

function snapshotCards(cards) {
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

function readSavedPulls() {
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

function formatSavedAt(savedAt) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(savedAt));
}

function OracleGlyph({ variant }) {
  return (
    <div className={`glyph glyph-${variant}`} aria-hidden="true">
      <span />
      <span />
      <span />
    </div>
  );
}

function DeckCard({ meta, card, drawIndex, orderIndex }) {
  const title = meta.getTitle(card);
  const subtitle = meta.getSubtitle(card);
  const body = meta.getBody(card);

  return (
    <article
      className={`deck-card deck-card-${meta.key}`}
      style={{ "--reveal-delay": `${orderIndex * 165}ms` }}
      aria-labelledby={`${meta.key}-card-title`}
    >
      <div className="card-inner" key={`${meta.key}-${card.id}-${drawIndex}`}>
        <div className="card-face card-back" aria-hidden="true">
          <OracleGlyph variant={orderIndex + 1} />
          <span>{meta.label}</span>
        </div>
        <div className="card-face card-front">
          <div className="corner top-left" />
          <div className="corner top-right" />
          <div className="corner bottom-left" />
          <div className="corner bottom-right" />

          <div className="card-label">{meta.label}</div>
          <div className="sigil-wrap" aria-hidden="true">
            <OracleGlyph variant={orderIndex + 1} />
          </div>
          <div className="card-copy">
            <h2 id={`${meta.key}-card-title`}>{title}</h2>
            {meta.key === "figure" ? (
              <p className="origin-tag">true origin: {subtitle}</p>
            ) : (
              <p className="card-subtitle">{subtitle}</p>
            )}
            <p>{body}</p>
          </div>
          <span className="card-order" aria-hidden="true">
            <span>{orderIndex + 1}</span>
          </span>
        </div>
      </div>
    </article>
  );
}

function PromptBlock({ cards }) {
  return (
    <section className="prompt-block" aria-labelledby="oracle-prompt-title">
      <div className="prompt-label">
        <span />
        <h2 id="oracle-prompt-title">The Reading</h2>
        <span />
      </div>
      <p>
        An omen opens in the <strong>{cards.pantheon.name}</strong> current. {" "}
        <strong>{cards.figure.name}</strong>, born of {" "}
        <strong>{cards.figure.trueOrigin}</strong>, walks through {" "}
        <strong>{cards.period.name}</strong>. Tell what follows in {" "}
        <strong>{cards.style.name}</strong>.
      </p>
    </section>
  );
}

function OracleCore() {
  return (
    <div className="oracle-core" aria-hidden="true">
      <span className="core-orbit" />
      <span className="core-rays" />
      <span className="core-light" />
    </div>
  );
}

function SavedPullDrawer({ isOpen, savedPulls, onClose, onRemove }) {
  if (!isOpen) {
    return null;
  }

  return (
    <>
      <button
        className="drawer-backdrop"
        type="button"
        aria-label="Close saved pulls"
        onClick={onClose}
      />
      <aside
        className="saved-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="saved-pulls-title"
      >
        <header className="drawer-header">
          <div>
            <p>{savedPulls.length} saved</p>
            <h2 id="saved-pulls-title">Saved Pulls</h2>
          </div>
          <button className="icon-button" type="button" onClick={onClose}>
            <X size={20} aria-hidden="true" />
            <span className="sr-only">Close saved pulls</span>
          </button>
        </header>

        {savedPulls.length === 0 ? (
          <div className="empty-log">
            <Star size={28} aria-hidden="true" />
            <p>No omens have been kept. Mark a reading when it asks to return.</p>
          </div>
        ) : (
          <ol className="saved-list">
            {savedPulls.map((pull) => (
              <li className="saved-entry" key={pull.id}>
                <div className="saved-entry-topline">
                  <time dateTime={pull.savedAt}>{formatSavedAt(pull.savedAt)}</time>
                  <button
                    className="remove-entry"
                    type="button"
                    onClick={() => onRemove(pull.id)}
                  >
                    <Trash2 size={16} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
                <p className="saved-prompt">{pull.prompt}</p>
                <dl className="saved-card-grid">
                  <div>
                    <dt>Pantheon</dt>
                    <dd>{pull.cards.pantheon.name}</dd>
                  </div>
                  <div>
                    <dt>Figure</dt>
                    <dd>
                      {pull.cards.figure.name}
                      <span>{pull.cards.figure.trueOrigin}</span>
                    </dd>
                  </div>
                  <div>
                    <dt>Period</dt>
                    <dd>{pull.cards.period.name}</dd>
                  </div>
                  <div>
                    <dt>Style</dt>
                    <dd>{pull.cards.style.name}</dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        )}
      </aside>
    </>
  );
}

function AdminView({ customDecks, combinedDecks, onAddEntry, onDeleteEntry, navigate }) {
  const [selectedDeck, setSelectedDeck] = useState("pantheon");
  const [formValues, setFormValues] = useState(() => createBlankEntry("pantheon"));
  const [idTouched, setIdTouched] = useState(false);
  const [message, setMessage] = useState("");
  const [exportText, setExportText] = useState("");
  const fields = adminDeckFields[selectedDeck];
  const addedEntries = customDecks[selectedDeck] || [];
  const totalAddedCount = Object.values(customDecks).reduce(
    (total, entries) => total + entries.length,
    0,
  );

  function handleDeckChange(event) {
    const nextDeck = event.target.value;
    setSelectedDeck(nextDeck);
    setFormValues(createBlankEntry(nextDeck));
    setIdTouched(false);
    setMessage("");
  }

  function handleFieldChange(fieldName, value) {
    setFormValues((current) => {
      const next = { ...current, [fieldName]: value };
      if (fieldName === "name" && !idTouched) {
        next.id = slugify(value);
      }
      return next;
    });

    if (fieldName === "id") {
      setIdTouched(true);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    const entry = prepareEntry(selectedDeck, formValues);
    const missingField = fields.find(
      (field) => field.required && !entry[field.name],
    );

    if (missingField) {
      setMessage(`${missingField.label} is required.`);
      return;
    }

    if (!entry.id) {
      entry.id = slugify(entry.name);
    }

    const idExists = combinedDecks[selectedDeck].some((item) => item.id === entry.id);
    if (idExists) {
      setMessage(`The id "${entry.id}" already exists in ${deckLabels[selectedDeck]}.`);
      return;
    }

    onAddEntry(selectedDeck, entry);
    setFormValues(createBlankEntry(selectedDeck));
    setIdTouched(false);
    setMessage(`Added ${entry.name} to ${deckLabels[selectedDeck]}.`);
  }

  function handleExport() {
    setExportText(exportCustomDecks(customDecks));
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p>Backstage Tool</p>
          <h1>Mythology Rolodex Admin</h1>
        </div>
        <button className="admin-secondary" type="button" onClick={() => navigate("/")}>
          <ArrowLeft size={18} aria-hidden="true" />
          Back to Deck
        </button>
      </header>

      <section className="admin-grid">
        <form className="admin-panel admin-form" onSubmit={handleSubmit}>
          <div className="admin-panel-heading">
            <h2>Add Entry</h2>
            <label>
              Deck
              <select value={selectedDeck} onChange={handleDeckChange}>
                {Object.entries(deckLabels).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="admin-fields">
            {fields.map((field) => (
              <label key={field.name}>
                <span>
                  {field.label}
                  {field.required ? " *" : ""}
                </span>
                {field.type === "textarea" ? (
                  <textarea
                    value={formValues[field.name] || ""}
                    onChange={(event) => handleFieldChange(field.name, event.target.value)}
                    rows={4}
                  />
                ) : (
                  <input
                    value={formValues[field.name] || ""}
                    onChange={(event) => handleFieldChange(field.name, event.target.value)}
                  />
                )}
                {field.hint ? <small>{field.hint}</small> : null}
              </label>
            ))}
          </div>

          {message ? <p className="admin-message">{message}</p> : null}

          <button className="admin-primary" type="submit">
            <Plus size={18} aria-hidden="true" />
            Add to {deckLabels[selectedDeck]}
          </button>
        </form>

        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <h2>Added Entries</h2>
              <p>{totalAddedCount} browser-stored entries</p>
            </div>
            <button className="admin-secondary" type="button" onClick={handleExport}>
              <Download size={18} aria-hidden="true" />
              Export JSON
            </button>
          </div>

          <div className="admin-added-groups">
            {Object.entries(deckLabels).map(([deckKey, label]) => (
              <section className="admin-added-group" key={deckKey}>
                <h3>
                  {label}
                  <span>{customDecks[deckKey].length}</span>
                </h3>
                {customDecks[deckKey].length === 0 ? (
                  <p className="admin-empty">No added entries.</p>
                ) : (
                  <ul>
                    {customDecks[deckKey].map((entry) => (
                      <li key={entry.id}>
                        <div>
                          <strong>{entry.name}</strong>
                          <code>{entry.id}</code>
                        </div>
                        <button
                          className="admin-danger"
                          type="button"
                          onClick={() => onDeleteEntry(deckKey, entry.id)}
                        >
                          Delete
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>

          {exportText ? (
            <label className="admin-export">
              Exported additions
              <textarea readOnly value={exportText} rows={14} />
            </label>
          ) : null}
        </section>
      </section>
    </main>
  );
}

export default function App() {
  const [route, setRoute] = useState(getRoute);
  const [customDecks, setCustomDecks] = useState(readCustomDecks);
  const combinedDecks = useMemo(() => mergeDecks(customDecks), [customDecks]);
  const [cards, setCards] = useState(() => drawCards(mergeDecks(readCustomDecks())));
  const [drawIndex, setDrawIndex] = useState(0);
  const [savedPulls, setSavedPulls] = useState(readSavedPulls);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const prompt = useMemo(() => makePrompt(cards), [cards]);
  const currentSignature = useMemo(() => makeSignature(cards), [cards]);
  const currentSaved = useMemo(
    () => savedPulls.some((pull) => pull.signature === currentSignature),
    [currentSignature, savedPulls],
  );

  useEffect(() => {
    window.localStorage.setItem(SAVED_PULLS_KEY, JSON.stringify(savedPulls));
  }, [savedPulls]);

  useEffect(() => {
    window.localStorage.setItem(CUSTOM_DECKS_KEY, JSON.stringify(customDecks));
  }, [customDecks]);

  useEffect(() => {
    const handlePopState = () => setRoute(getRoute());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === CUSTOM_DECKS_KEY) {
        setCustomDecks(readCustomDecks());
      }
    };
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  useEffect(() => {
    if (!isDrawerOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen]);

  useEffect(() => {
    setCards((current) => {
      const hasMissingCard = Object.entries(current).some(
        ([deckKey, card]) =>
          !combinedDecks[deckKey].some((deckCard) => deckCard.id === card.id),
      );
      return hasMissingCard ? drawCards(combinedDecks) : current;
    });
  }, [combinedDecks]);

  function handleShuffle() {
    setCards((current) => drawCards(combinedDecks, current));
    setDrawIndex((index) => index + 1);
  }

  function navigate(path) {
    window.history.pushState({}, "", path);
    setRoute(getRoute());
  }

  function handleAddCustomEntry(deckKey, entry) {
    setCustomDecks((current) => ({
      ...current,
      [deckKey]: [entry, ...(current[deckKey] || [])],
    }));
  }

  function handleDeleteCustomEntry(deckKey, id) {
    setCustomDecks((current) => ({
      ...current,
      [deckKey]: current[deckKey].filter((entry) => entry.id !== id),
    }));
  }

  function handleSavePull() {
    if (currentSaved) {
      setIsDrawerOpen(true);
      return;
    }

    const savedAt = new Date().toISOString();
    setSavedPulls((current) => [
      {
        id: `${Date.now()}-${currentSignature}`,
        savedAt,
        signature: currentSignature,
        cards: snapshotCards(cards),
        prompt,
      },
      ...current,
    ]);
    setIsDrawerOpen(true);
  }

  function handleRemovePull(id) {
    setSavedPulls((current) => current.filter((pull) => pull.id !== id));
  }

  if (route === "admin") {
    return (
      <AdminView
        customDecks={customDecks}
        combinedDecks={combinedDecks}
        onAddEntry={handleAddCustomEntry}
        onDeleteEntry={handleDeleteCustomEntry}
        navigate={navigate}
      />
    );
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div className="title-block">
          <h1>Mythology Rolodex</h1>
        </div>
        <div className="header-actions" aria-label="Deck actions">
          <button className="shuffle-button" type="button" onClick={handleShuffle}>
            <Shuffle size={21} strokeWidth={2.3} aria-hidden="true" />
            <span className="wide-label">Shuffle the Decks</span>
            <span className="compact-label">Shuffle</span>
          </button>
          <button
            className={`save-pull-button ${currentSaved ? "is-saved" : ""}`}
            type="button"
            aria-pressed={currentSaved}
            title={currentSaved ? "Open this saved pull" : "Save this pull"}
            onClick={handleSavePull}
          >
            <Star
              size={20}
              fill={currentSaved ? "currentColor" : "none"}
              aria-hidden="true"
            />
            <span className="wide-label">
              {currentSaved ? "Saved Pull" : "Save Pull"}
            </span>
            <span className="compact-label">Save</span>
          </button>
          <button
            className="saved-log-button"
            type="button"
            title="Open saved pulls"
            onClick={() => setIsDrawerOpen(true)}
          >
            <BookMarked size={20} aria-hidden="true" />
            <span className="wide-label">Saved Pulls</span>
            <span className="compact-label">Saved</span>
            <strong>{savedPulls.length}</strong>
          </button>
          <a
            className="admin-link"
            href="/admin"
            onClick={(event) => {
              event.preventDefault();
              navigate("/admin");
            }}
          >
            <Settings size={18} aria-hidden="true" />
            <span>Admin</span>
          </a>
        </div>
      </header>

      <section className="oracle-stage" aria-label="Revealed mythology cards">
        <div className="oracle-axis oracle-axis-horizontal" aria-hidden="true" />
        <div className="oracle-axis oracle-axis-vertical" aria-hidden="true" />
        <OracleCore />
        {deckMeta.map((meta, index) => (
          <DeckCard
            key={meta.key}
            meta={meta}
            card={cards[meta.key]}
            drawIndex={drawIndex}
            orderIndex={index}
          />
        ))}
      </section>

      <PromptBlock cards={cards} />

      <footer className="deck-count" aria-label="Deck size summary">
        <Sparkles size={15} aria-hidden="true" />
        <span>Pantheons {combinedDecks.pantheon.length}</span>
        <span>Figures {combinedDecks.figure.length}</span>
        <span>Periods {combinedDecks.period.length}</span>
        <span>Styles {combinedDecks.style.length}</span>
      </footer>

      <span className="sr-only" aria-live="polite">
        {prompt}
      </span>

      <SavedPullDrawer
        isOpen={isDrawerOpen}
        savedPulls={savedPulls}
        onClose={() => setIsDrawerOpen(false)}
        onRemove={handleRemovePull}
      />
    </main>
  );
}

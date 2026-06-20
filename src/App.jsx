import { useEffect, useMemo, useState } from "react";
import {
  BookMarked,
  Settings,
  Shuffle,
  Sparkles,
  Star,
} from "lucide-react";
import AdminView from "./components/AdminView";
import { OracleStage, Reading } from "./components/OracleStage";
import SavedPullDrawer from "./components/SavedPullDrawer";
import {
  CUSTOM_DECKS_KEY,
  drawCards,
  mergeDecks,
  readCustomDecks,
} from "./lib/decks";
import {
  SAVED_PULLS_KEY,
  makePrompt,
  makeSignature,
  readSavedPulls,
  snapshotCards,
} from "./lib/pulls";

function getRoute() {
  if (typeof window === "undefined") {
    return "main";
  }

  return window.location.pathname === "/admin" ? "admin" : "main";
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

  function navigate(path) {
    window.history.pushState({}, "", path);
    setRoute(getRoute());
  }

  function handleShuffle() {
    setCards((current) => drawCards(combinedDecks, current));
    setDrawIndex((index) => index + 1);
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
      <aside className="bureau-rail" aria-hidden="true">
        <span>Myth Index Bureau</span>
        <code>REF. MR-042</code>
      </aside>

      <header className="app-header">
        <div className="folio-mark" aria-hidden="true">
          <span>No.</span>
          <strong>042</strong>
        </div>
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

      <OracleStage cards={cards} drawIndex={drawIndex} onShuffle={handleShuffle} />
      <Reading cards={cards} />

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
        onRemove={(id) => setSavedPulls((current) => current.filter((pull) => pull.id !== id))}
      />
    </main>
  );
}

import { useCallback, useEffect, useMemo, useState } from "react";
import { Sparkles } from "lucide-react";
import { DECK_KEYS } from "./data/index.js";
import {
  buildShareUrl,
  drawCards,
  drawSingleCard,
  makeSignature,
  reconcileCards,
  resolveCardsFromQuery,
  snapshotCards,
} from "./lib/decks.js";
import { formatPromptText } from "./lib/prompts.js";
import { useDeckStore } from "./hooks/useDeckStore.js";
import { useRoute } from "./hooks/useRoute.js";
import { Header } from "./components/Header.jsx";
import { OracleStage } from "./components/OracleStage.jsx";
import { PromptBlock } from "./components/PromptBlock.jsx";
import { SavedPullDrawer } from "./components/SavedPullDrawer.jsx";
import { AdminView } from "./components/AdminView.jsx";

function initialDrawCounts() {
  return { pantheon: 0, figure: 0, period: 0, style: 0 };
}

function isTypingTarget(target) {
  if (!target) {
    return false;
  }
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function App() {
  const { route, navigate } = useRoute();
  const {
    customDecks,
    combinedDecks,
    savedPulls,
    addCustomEntry,
    updateCustomEntry,
    deleteCustomEntry,
    importCustomEntries,
    addSavedPull,
    removeSavedPull,
  } = useDeckStore();

  const [cards, setCards] = useState(() => {
    const fromQuery =
      typeof window !== "undefined"
        ? resolveCardsFromQuery(combinedDecks, window.location.search)
        : null;
    return fromQuery || drawCards(combinedDecks);
  });
  const [lockedDecks, setLockedDecks] = useState({});
  const [drawCounts, setDrawCounts] = useState(initialDrawCounts);
  const [promptMode, setPromptMode] = useState("omen");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const promptText = useMemo(
    () => formatPromptText(cards, promptMode),
    [cards, promptMode],
  );
  const currentSignature = useMemo(() => makeSignature(cards), [cards]);
  const currentSaved = useMemo(
    () => savedPulls.some((pull) => pull.signature === currentSignature),
    [currentSignature, savedPulls],
  );
  const allLocked = useMemo(
    () => DECK_KEYS.every((key) => Boolean(lockedDecks[key])),
    [lockedDecks],
  );
  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") {
      return "";
    }
    return buildShareUrl(cards, window.location);
  }, [cards]);

  useEffect(() => {
    setCards((current) => reconcileCards(current, combinedDecks));
  }, [combinedDecks]);

  const handleShuffle = useCallback(() => {
    if (allLocked) {
      return;
    }
    setCards((current) => drawCards(combinedDecks, current, lockedDecks));
    setDrawCounts((counts) =>
      Object.fromEntries(
        DECK_KEYS.map((key) => [
          key,
          lockedDecks[key] ? counts[key] : counts[key] + 1,
        ]),
      ),
    );
  }, [allLocked, combinedDecks, lockedDecks]);

  const handleToggleLock = useCallback((deckKey) => {
    setLockedDecks((current) => ({
      ...current,
      [deckKey]: !current[deckKey],
    }));
  }, []);

  const handleRerollCard = useCallback(
    (deckKey) => {
      if (lockedDecks[deckKey]) {
        return;
      }
      setCards((current) => drawSingleCard(combinedDecks, deckKey, current));
      setDrawCounts((counts) => ({
        ...counts,
        [deckKey]: counts[deckKey] + 1,
      }));
    },
    [combinedDecks, lockedDecks],
  );

  const handleSavePull = useCallback(() => {
    if (currentSaved) {
      setIsDrawerOpen(true);
      return;
    }

    addSavedPull({
      id: `${Date.now()}-${currentSignature}`,
      savedAt: new Date().toISOString(),
      signature: currentSignature,
      cards: snapshotCards(cards),
      prompt: promptText,
    });
    setIsDrawerOpen(true);
  }, [addSavedPull, cards, currentSaved, currentSignature, promptText]);

  const handleLoadPull = useCallback(
    (pull) => {
      const restored = Object.fromEntries(
        DECK_KEYS.map((key) => {
          const snapshot = pull.cards[key];
          const fullCard = combinedDecks[key].find(
            (item) => item.id === snapshot.id,
          );
          return [key, fullCard || snapshot];
        }),
      );
      setCards(restored);
      setLockedDecks({});
      setDrawCounts((counts) =>
        Object.fromEntries(DECK_KEYS.map((key) => [key, counts[key] + 1])),
      );
      setIsDrawerOpen(false);
    },
    [combinedDecks],
  );

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && isDrawerOpen) {
        setIsDrawerOpen(false);
        return;
      }

      if (
        route !== "main" ||
        isDrawerOpen ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey ||
        isTypingTarget(event.target)
      ) {
        return;
      }

      if (event.code === "Space") {
        event.preventDefault();
        handleShuffle();
      } else if (event.key.toLowerCase() === "s") {
        event.preventDefault();
        handleSavePull();
      } else if (event.key.toLowerCase() === "c") {
        event.preventDefault();
        navigator.clipboard?.writeText(promptText).catch(() => {});
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleSavePull, handleShuffle, isDrawerOpen, promptText, route]);

  if (route === "admin") {
    return (
      <AdminView
        customDecks={customDecks}
        combinedDecks={combinedDecks}
        onAddEntry={addCustomEntry}
        onUpdateEntry={updateCustomEntry}
        onDeleteEntry={deleteCustomEntry}
        onImportEntries={importCustomEntries}
        navigate={navigate}
      />
    );
  }

  return (
    <main className="app-shell">
      <Header
        currentSaved={currentSaved}
        savedCount={savedPulls.length}
        allLocked={allLocked}
        onShuffle={handleShuffle}
        onSavePull={handleSavePull}
        onOpenDrawer={() => setIsDrawerOpen(true)}
        onOpenAdmin={() => navigate("/admin")}
      />

      <OracleStage
        cards={cards}
        drawCounts={drawCounts}
        lockedDecks={lockedDecks}
        onToggleLock={handleToggleLock}
        onRerollCard={handleRerollCard}
      />

      <PromptBlock
        cards={cards}
        promptMode={promptMode}
        promptText={promptText}
        shareUrl={shareUrl}
        onChangeMode={setPromptMode}
      />

      <footer className="deck-count" aria-label="Deck size summary">
        <div className="deck-count-stats">
          <Sparkles size={15} aria-hidden="true" />
          <span>Pantheons {combinedDecks.pantheon.length}</span>
          <span>Figures {combinedDecks.figure.length}</span>
          <span>Periods {combinedDecks.period.length}</span>
          <span>Styles {combinedDecks.style.length}</span>
        </div>
        <p className="shortcut-hint">
          <kbd>Space</kbd> shuffle · <kbd>S</kbd> save · <kbd>C</kbd> copy
        </p>
      </footer>

      <span className="sr-only" aria-live="polite">
        {promptText}
      </span>

      <SavedPullDrawer
        isOpen={isDrawerOpen}
        savedPulls={savedPulls}
        onClose={() => setIsDrawerOpen(false)}
        onLoadPull={handleLoadPull}
        onRemove={removeSavedPull}
      />
    </main>
  );
}

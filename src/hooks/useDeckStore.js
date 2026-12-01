import { useCallback, useEffect, useMemo, useState } from "react";
import { BASE_DECKS, DECK_KEYS } from "../data/index.js";
import { mergeDecks } from "../lib/decks.js";
import {
  CUSTOM_DECKS_KEY,
  SAVED_PULLS_KEY,
  readCustomDecks,
  readSavedPulls,
  writeCustomDecks,
  writeSavedPulls,
} from "../lib/storage.js";

export function useDeckStore() {
  const [customDecks, setCustomDecks] = useState(readCustomDecks);
  const [savedPulls, setSavedPulls] = useState(readSavedPulls);

  const combinedDecks = useMemo(
    () => mergeDecks(BASE_DECKS, customDecks),
    [customDecks],
  );

  useEffect(() => {
    writeCustomDecks(customDecks);
  }, [customDecks]);

  useEffect(() => {
    writeSavedPulls(savedPulls);
  }, [savedPulls]);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === CUSTOM_DECKS_KEY) {
        setCustomDecks(readCustomDecks());
      } else if (event.key === SAVED_PULLS_KEY) {
        setSavedPulls(readSavedPulls());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const addCustomEntry = useCallback((deckKey, entry) => {
    setCustomDecks((current) => ({
      ...current,
      [deckKey]: [entry, ...(current[deckKey] || [])],
    }));
  }, []);

  const updateCustomEntry = useCallback((deckKey, originalId, updatedEntry) => {
    setCustomDecks((current) => ({
      ...current,
      [deckKey]: (current[deckKey] || []).map((item) =>
        item.id === originalId ? updatedEntry : item,
      ),
    }));
  }, []);

  const deleteCustomEntry = useCallback((deckKey, id) => {
    setCustomDecks((current) => ({
      ...current,
      [deckKey]: (current[deckKey] || []).filter((entry) => entry.id !== id),
    }));
  }, []);

  const importCustomEntries = useCallback((additions) => {
    setCustomDecks((current) =>
      Object.fromEntries(
        DECK_KEYS.map((key) => [
          key,
          [...(additions[key] || []), ...(current[key] || [])],
        ]),
      ),
    );
  }, []);

  const addSavedPull = useCallback((pull) => {
    setSavedPulls((current) => [pull, ...current]);
  }, []);

  const removeSavedPull = useCallback((id) => {
    setSavedPulls((current) => current.filter((pull) => pull.id !== id));
  }, []);

  return {
    customDecks,
    combinedDecks,
    savedPulls,
    addCustomEntry,
    updateCustomEntry,
    deleteCustomEntry,
    importCustomEntries,
    addSavedPull,
    removeSavedPull,
  };
}

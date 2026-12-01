import { BookMarked, Settings, Shuffle, Star } from "lucide-react";

export function Header({
  currentSaved,
  savedCount,
  allLocked,
  onShuffle,
  onSavePull,
  onOpenDrawer,
  onOpenAdmin,
}) {
  return (
    <header className="app-header">
      <div className="title-block">
        <h1>Mythology Rolodex</h1>
      </div>

      <div className="header-actions" aria-label="Deck actions">
        <button
          className="shuffle-button"
          type="button"
          onClick={onShuffle}
          disabled={allLocked}
          title={
            allLocked
              ? "Unlock at least one card to shuffle"
              : "Shuffle unlocked decks (Space)"
          }
        >
          <Shuffle size={20} strokeWidth={2.3} aria-hidden="true" />
          <span className="wide-label">Shuffle the Decks</span>
          <span className="compact-label">Shuffle</span>
        </button>

        <button
          className={`save-pull-button ${currentSaved ? "is-saved" : ""}`}
          type="button"
          aria-pressed={currentSaved}
          title={currentSaved ? "Open this saved pull" : "Save this pull (S)"}
          onClick={onSavePull}
        >
          <Star
            size={19}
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
          onClick={onOpenDrawer}
        >
          <BookMarked size={19} aria-hidden="true" />
          <span className="wide-label">Saved Pulls</span>
          <span className="compact-label">Saved</span>
          <strong>{savedCount}</strong>
        </button>

        <a
          className="admin-link"
          href="/admin"
          onClick={(event) => {
            event.preventDefault();
            onOpenAdmin();
          }}
        >
          <Settings size={18} aria-hidden="true" />
          <span>Admin</span>
        </a>
      </div>
    </header>
  );
}

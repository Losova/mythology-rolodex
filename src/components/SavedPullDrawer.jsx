import { Star, Trash2, X } from "lucide-react";
import { formatSavedAt } from "../lib/pulls";

export default function SavedPullDrawer({ isOpen, savedPulls, onClose, onRemove }) {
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

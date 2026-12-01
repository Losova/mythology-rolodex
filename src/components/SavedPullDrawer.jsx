import { useEffect, useState } from "react";
import { ArrowUpRight, Check, Copy, Star, Trash2, X } from "lucide-react";
import { formatSavedAt } from "../lib/storage.js";

export function SavedPullDrawer({
  isOpen,
  savedPulls,
  onClose,
  onLoadPull,
  onRemove,
}) {
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    if (!copiedId) {
      return undefined;
    }
    const timer = window.setTimeout(() => setCopiedId(null), 1600);
    return () => window.clearTimeout(timer);
  }, [copiedId]);

  if (!isOpen) {
    return null;
  }

  async function handleCopyPull(pull) {
    try {
      await navigator.clipboard.writeText(pull.prompt);
      setCopiedId(pull.id);
    } catch {
      setCopiedId(null);
    }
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
            <p>
              No omens have been kept yet. Save a reading when a collision catches
              your eye.
            </p>
          </div>
        ) : (
          <ol className="saved-list">
            {savedPulls.map((pull) => (
              <li className="saved-entry" key={pull.id}>
                <div className="saved-entry-topline">
                  <time dateTime={pull.savedAt}>{formatSavedAt(pull.savedAt)}</time>
                  <div className="saved-entry-actions">
                    <button
                      className="entry-action-btn"
                      type="button"
                      onClick={() => onLoadPull(pull)}
                      title="Load this spread onto the stage"
                    >
                      <ArrowUpRight size={15} aria-hidden="true" />
                      <span>Load</span>
                    </button>
                    <button
                      className="entry-action-btn"
                      type="button"
                      onClick={() => handleCopyPull(pull)}
                      title="Copy prompt"
                    >
                      {copiedId === pull.id ? (
                        <Check size={15} aria-hidden="true" />
                      ) : (
                        <Copy size={15} aria-hidden="true" />
                      )}
                      <span>{copiedId === pull.id ? "Copied" : "Copy"}</span>
                    </button>
                    <button
                      className="remove-entry"
                      type="button"
                      onClick={() => onRemove(pull.id)}
                      title="Remove saved pull"
                    >
                      <Trash2 size={15} aria-hidden="true" />
                      <span className="sr-only">Remove</span>
                    </button>
                  </div>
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

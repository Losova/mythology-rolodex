import { Lock, LockOpen, RotateCw } from "lucide-react";
import { OracleGlyph } from "./OracleGlyph.jsx";

export function DeckCard({
  meta,
  card,
  drawCount,
  orderIndex,
  isLocked,
  onToggleLock,
  onReroll,
}) {
  const title = meta.getTitle(card);
  const subtitle = meta.getSubtitle(card);
  const role = meta.getRole ? meta.getRole(card) : null;
  const body = meta.getBody(card);

  return (
    <article
      className={`deck-card deck-card-${meta.key} ${isLocked ? "is-locked" : ""}`}
      style={{ "--reveal-delay": `${orderIndex * 145}ms` }}
      aria-labelledby={`${meta.key}-card-title`}
    >
      <div className="card-inner" key={`${meta.key}-${card.id}-${drawCount}`}>
        <div className="card-face card-back" aria-hidden="true">
          <OracleGlyph variant={orderIndex + 1} />
          <span>{meta.label}</span>
        </div>

        <div className="card-face card-front">
          <div className="corner top-left" />
          <div className="corner top-right" />
          <div className="corner bottom-left" />
          <div className="corner bottom-right" />

          <div className="card-tools">
            <button
              className={`card-tool-btn ${isLocked ? "is-active" : ""}`}
              type="button"
              aria-pressed={isLocked}
              title={isLocked ? `Unlock ${meta.label}` : `Lock ${meta.label}`}
              onClick={() => onToggleLock(meta.key)}
            >
              {isLocked ? (
                <Lock size={14} aria-hidden="true" />
              ) : (
                <LockOpen size={14} aria-hidden="true" />
              )}
              <span className="sr-only">
                {isLocked ? `Unlock ${meta.label}` : `Lock ${meta.label}`}
              </span>
            </button>

            <button
              className="card-tool-btn"
              type="button"
              disabled={isLocked}
              title={
                isLocked
                  ? `Unlock ${meta.label} to redraw`
                  : `Redraw ${meta.label}`
              }
              onClick={() => onReroll(meta.key)}
            >
              <RotateCw size={14} aria-hidden="true" />
              <span className="sr-only">Redraw {meta.label}</span>
            </button>
          </div>

          <div className="card-label">{meta.label}</div>

          <div className="sigil-wrap" aria-hidden="true">
            <OracleGlyph variant={orderIndex + 1} />
          </div>

          <div className="card-copy">
            <h2 id={`${meta.key}-card-title`}>{title}</h2>
            {meta.key === "figure" ? (
              <>
                {role ? <p className="card-role">{role}</p> : null}
                <p className="origin-tag">true origin: {subtitle}</p>
              </>
            ) : (
              <p className="card-subtitle">{subtitle}</p>
            )}
            <p className="card-blurb">{body}</p>
          </div>
        </div>
      </div>

      <span className="card-order" aria-hidden="true">
        <span>{orderIndex + 1}</span>
      </span>
    </article>
  );
}

import { RotateCw } from "lucide-react";
import { deckMeta } from "../lib/decks";

const wheelTicks = Array.from({ length: 24 }, (_, index) => index);

function accessionCode(meta, card) {
  const token = card.id.replace(/[^a-z0-9]/gi, "").toUpperCase().slice(0, 8);
  return `${meta.code}-${token}`;
}

function DeckCard({ meta, card, drawIndex, orderIndex }) {
  const title = meta.getTitle(card);
  const subtitle = meta.getSubtitle(card);
  const body = meta.getBody(card);

  return (
    <article
      className={`deck-card deck-card-${meta.key}`}
      style={{ "--reveal-delay": `${orderIndex * 140}ms` }}
      aria-labelledby={`${meta.key}-card-title`}
    >
      <div className="card-inner" key={`${meta.key}-${card.id}-${drawIndex}`}>
        <span className="slip-tab" aria-hidden="true">
          {String(orderIndex + 1).padStart(2, "0")}
        </span>

        <header className="slip-header">
          <span className="card-label">{meta.label}</span>
          <code>{accessionCode(meta, card)}</code>
        </header>

        <div className="card-copy">
          <h2 id={`${meta.key}-card-title`}>{title}</h2>
          {meta.key === "figure" ? (
            <p className="origin-tag">true origin: {subtitle}</p>
          ) : (
            <p className="card-subtitle">{subtitle}</p>
          )}
          <p className="card-description">{body}</p>
        </div>

        <footer className="slip-footer" aria-hidden="true">
          <code>ACC. {String(orderIndex + 1).padStart(2, "0")}-{card.id.slice(0, 7)}</code>
          <span>{meta.stamp}</span>
        </footer>

        <span className={`catalog-stamp stamp-${meta.key}`} aria-hidden="true">
          {meta.stamp}
        </span>
        <span className="crop-mark crop-mark-top" aria-hidden="true" />
        <span className="crop-mark crop-mark-bottom" aria-hidden="true" />
      </div>
    </article>
  );
}

function IndexWheel({ drawIndex, onShuffle }) {
  return (
    <div
      className="index-wheel"
      style={{ "--wheel-turn": `${drawIndex * 90}deg` }}
    >
      <span className="wheel-word wheel-word-top">Pantheon</span>
      <span className="wheel-word wheel-word-right">Figure</span>
      <span className="wheel-word wheel-word-bottom">Period</span>
      <span className="wheel-word wheel-word-left">Style</span>

      <div className="wheel-rim" aria-hidden="true">
        {wheelTicks.map((tick) => (
          <span
            key={tick}
            className="wheel-tick"
            style={{ "--tick-angle": `${tick * 15}deg` }}
          />
        ))}
      </div>

      <button
        className="turn-dial"
        type="button"
        aria-label="Turn the index and shuffle the decks"
        title="Shuffle the decks"
        onClick={onShuffle}
      >
        <RotateCw size={18} aria-hidden="true" />
        <span>Turn</span>
      </button>
    </div>
  );
}

export function OracleStage({ cards, drawIndex, onShuffle }) {
  return (
    <section className="oracle-stage" aria-label="Revealed mythology cards">
      <div className="index-track index-track-horizontal" aria-hidden="true" />
      <div className="index-track index-track-vertical" aria-hidden="true" />
      <IndexWheel drawIndex={drawIndex} onShuffle={onShuffle} />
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
  );
}

export function Reading({ cards }) {
  return (
    <section className="prompt-block" aria-labelledby="oracle-prompt-title">
      <span className="paperclip" aria-hidden="true" />
      <div className="prompt-label">
        <span className="reading-index" aria-hidden="true">042</span>
        <h2 id="oracle-prompt-title">The Reading</h2>
      </div>
      <p>
        An omen opens in the <strong>{cards.pantheon.name}</strong> current. {" "}
        <strong>{cards.figure.name}</strong>, born of {" "}
        <strong>{cards.figure.trueOrigin}</strong>, walks through {" "}
        <strong>{cards.period.name}</strong>. Tell what follows in {" "}
        <strong>{cards.style.name}</strong>.
      </p>
      <span className="reading-stamp" aria-hidden="true">
        Index card<br />No. 042
      </span>
    </section>
  );
}

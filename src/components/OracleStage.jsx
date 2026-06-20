import { deckMeta } from "../lib/decks";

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

function OracleCore() {
  return (
    <div className="oracle-core" aria-hidden="true">
      <span className="core-orbit" />
      <span className="core-rays" />
      <span className="core-light" />
    </div>
  );
}

export function OracleStage({ cards, drawIndex }) {
  return (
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
  );
}

export function Reading({ cards }) {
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

import { DECK_META } from "../data/index.js";
import { DeckCard } from "./DeckCard.jsx";

export function OracleStage({
  cards,
  drawCounts,
  lockedDecks,
  onToggleLock,
  onRerollCard,
}) {
  return (
    <section className="oracle-stage" aria-label="Revealed mythology cards">
      <div className="oracle-axis oracle-axis-horizontal" aria-hidden="true" />
      <div className="oracle-axis oracle-axis-vertical" aria-hidden="true" />

      <div className="oracle-core" aria-hidden="true">
        <span className="core-orbit" />
        <span className="core-rays" />
        <span className="core-light" />
      </div>

      {DECK_META.map((meta, index) => (
        <DeckCard
          key={meta.key}
          meta={meta}
          card={cards[meta.key]}
          drawCount={drawCounts[meta.key] || 0}
          orderIndex={index}
          isLocked={Boolean(lockedDecks[meta.key])}
          onToggleLock={onToggleLock}
          onReroll={onRerollCard}
        />
      ))}
    </section>
  );
}

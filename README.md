# Mythology Rolodex

A browser-based mythology prompt generator for writers and illustrators. Draw four independent cards — **Pantheon**, **Figure**, **Period**, and **Style** — to spark unexpected mythic collisions.

## Features

- **Four Independent Decks**: 35 pantheons, 153 mythic figures (with true origin and role), 35 historical and speculative periods, and 35 visual styles.
- **Lock & Reroll**: Pin any card you want to keep and shuffle the remaining decks, or redraw a single card on its own.
- **Three Reading Voices**: Switch the generated reading between *Omen*, *Story Hook*, and *Visual Brief*, copy the prompt in one click, or copy a shareable link to the exact spread.
- **Saved Pulls**: Bookmark favorite combinations in `localStorage`, load any saved spread back onto the compass stage, or copy its prompt.
- **Backstage Deck Manager (`/admin`)**: Add, edit, delete, import, and export custom entries in your browser without touching source files.
- **Keyboard Shortcuts**: Press `Space` to shuffle unlocked cards, `S` to save the current pull, and `C` to copy the reading.

## Development

```bash
npm install
npm run dev
```

Run tests and production build:

```bash
npm test
npm run build
```

## Project Structure

```text
src/
├── components/   # Header, OracleStage, DeckCard, PromptBlock, SavedPullDrawer, AdminView
├── data/         # Built-in JSON decks and field definitions
├── hooks/        # Client routing and localStorage-backed deck/pull state
├── lib/          # Pure deck drawing, URL sharing, JSON import/export, and prompt formatters
└── styles/       # Modular CSS (tokens, layout, stage, drawer, admin)
```

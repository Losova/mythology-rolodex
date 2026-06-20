# Mythology Rolodex

A writing prompt generator built around deliberate mismatch. Each pull combines a
pantheon, a mythic figure, a period, and a visual style. The figure keeps its real
origin even when the other cards come from somewhere completely different.

![Mythology Rolodex interface](docs/mythology-rolodex.png)

## How it works

The four decks live as JSON in `src/data`. Shuffling chooses one entry from each
deck and turns the result into a short story prompt. A pull can be saved for later,
and the `/admin` view can add temporary deck entries without changing the source
files.

Saved pulls and admin additions use `localStorage`. They belong to the current
browser and are not sent anywhere.

## Run locally

```bash
npm install
npm run dev
```

The production build is the usual Vite output:

```bash
npm run build
npm run preview
```

## Project layout

```text
src/
  components/  oracle, drawer, and admin surfaces
  data/        the four base decks
  lib/         deck and saved-pull behavior
  App.jsx      application state and routing
```

There is no backend. Custom entries are intentionally kept separate from the base
JSON so they can be exported, reviewed, and folded into the source decks later.

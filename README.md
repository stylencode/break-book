# BreakBook

A breaking reference: look up moves, concepts, how-tos and history. Built as a PWA with Next.js, TypeScript, Tailwind CSS and Firebase.

## Run it

```bash
npm install
cp .env.example .env.local   # add your Firebase web config to enable sign-in
npm run dev
```

Open http://localhost:3000.

## Where things are

| Path | What it is |
| --- | --- |
| `content/moves.csv` | Move content. Same columns the admin's Import CSV will accept. Lists use `\|` between values. |
| `content/concepts.csv` | Concept articles (cypher, transitions, stacks…). |
| `src/lib/content.ts` | Loads and shapes content for pages. Swaps to Firestore once the admin exists. |
| `src/app/(app)/` | Browse, family, move, search, saved and notebook pages, with the tab bar. |
| `src/app/sign-in/` | Sign in / create account with Firebase Auth (email and Google). |
| `src/app/globals.css` | Light and dark theme tokens, matching the Figma variables. |

Saved moves and notebook notes are kept in the browser for now. In notes, type `@` to tag a move (`@windmill`).

## Design

Figma: https://www.figma.com/design/a3oNgXGNpMDPtAlXr5miGc

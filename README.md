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

## Firebase

BreakBook uses its own Firebase project (not FreshCart's).

1. Create a project in the [Firebase console](https://console.firebase.google.com), add a web app, and copy its config into `.env.local`.
2. Turn on Email/Password and Google under Authentication.
3. If the project ID isn't `break-book`, change it in `.firebaserc`.
4. Deploy the rules: `npx firebase-tools deploy --only firestore:rules,storage`.

| File | What it does |
| --- | --- |
| `firestore.rules` | Published content is public. Editors read drafts and write. Admins delete. Each user's saved moves and notes are private to them. |
| `storage.rules` | Media is public to read. Editors upload MP4/WebM clips and JPG/PNG/WebP images up to 50 MB. |

### Making someone an editor

Roles are Firebase Auth custom claims (`editor` or `admin`), set from a trusted machine with the Admin SDK:

```js
await getAuth().setCustomUserClaims(uid, { editor: true });
```

## Design

Figma: https://www.figma.com/design/a3oNgXGNpMDPtAlXr5miGc

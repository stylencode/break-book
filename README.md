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
| `src/app/sitemap.ts`, `src/app/robots.ts` | Sitemap and robots.txt. Moves without a description and how-to steps stay out of the sitemap and are marked noindex. |
| `src/lib/seo.tsx`, `src/lib/og.tsx` | Canonical URLs, share previews, structured data, and the share images for moves, families and articles. |

Saved moves and notebook notes are kept in the browser for now. In notes, type `@` to tag a move (`@windmill`).

## Firebase

BreakBook uses its own Firebase project (not FreshCart's).

1. Create a project in the [Firebase console](https://console.firebase.google.com), add a web app, and copy its config into `.env.local`.
2. Turn on Email/Password and Google under Authentication.
3. The project ID is `break-book-aaa41` (set in `.firebaserc`).
4. Create the Firestore database (Build > Firestore Database > Create database, production mode).
5. Publish the rules: paste `firestore.rules` into Firestore > Rules, or run `npx firebase-tools deploy --only firestore:rules`.

| File | What it does |
| --- | --- |
| `firestore.rules` | Published moves and articles are public to read. Editors read drafts and write. Admins delete. Each user's saved moves and notes are private to them. |
| `storage.rules` | Media is public to read. Editors upload MP4/WebM clips and JPG/PNG/WebP images up to 50 MB. Needs the Blaze plan. |

## Admin

The admin is at `/admin`. Editors sign in there with their BreakBook account.

### Making someone an editor

The first admin is added by hand:

1. Sign in at `/admin`. The page shows your user ID.
2. In the Firebase console, open Firestore and add a document to the `editors` collection. Use the user ID as the document ID and give it one field, `role`, set to `admin`.
3. Reload `/admin`.

After that, admins invite people from **Admin > Editors**:

1. Enter their email and pick a role (Editor or Admin). Firebase emails them a sign-in link. This needs **Authentication > Sign-in method > Email/Password > Email link (passwordless sign-in)** turned on. If it's off, the page gives you a link to send yourself.
2. They open the link (or sign in with Google using the invited email) and become an editor. From then on they see an **Admin** button on the home page.
3. Admins can change roles, remove people and cancel invites on the same page. Editors add, edit and publish content; admins can also delete content and manage editors.

Custom claims (`{ editor: true }` or `{ admin: true }` set with the Admin SDK) work too.

### Where content comes from

Until anything is imported, the site reads the starter content in `content/` (moves.csv and learn/*.md). After **Import > Import starter content**, the site reads Firestore instead and shows only entries set to Published. Select entries in the Moves or Articles list to publish many at once. Edits show up within a few minutes. Every save also writes a copy to `revisions`.

### Working locally with emulators

```bash
npx firebase-tools emulators:start --only auth,firestore
NEXT_PUBLIC_USE_EMULATORS=1 npm run dev
```

## Design

Figma: https://www.figma.com/design/a3oNgXGNpMDPtAlXr5miGc

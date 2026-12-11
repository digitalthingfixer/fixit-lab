# Fix-It Lab: WCAG 2.2

A game for learning WCAG 2.2 by fixing hot messes. Pick a hero (Writer,
Developer or Designer), then tap everything that would lock someone out of
a web page, a phone app, a slide, or a code file. 300 levels, 30 bosses,
hearts, Patch Potions, hint keys and plenty of confetti.

Made by Pixel Lab · [stephyhogan.com](https://stephyhogan.com)

Every rule in the game comes from
[WCAG 2.2](https://www.w3.org/TR/WCAG22/) (W3C Recommendation, 12 December 2024),
and every finding links to its W3C *Understanding* page.

---

## Run it on your computer

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

The game works straight away, saving progress in the browser.
Accounts are optional (see below).

## Publish it

**SiteGround (how it's set up now):** every push to `main` builds the game
and uploads it to `public_html/fix-it-lab`, so it lives at
**https://stephyhogan.com/fix-it-lab/**. See
`.github/workflows/publish.yml`. It needs three repository secrets
(*Settings → Secrets and variables → Actions*): `FTP_SERVER`,
`FTP_USERNAME`, `FTP_PASSWORD`, from SiteGround *Site Tools → Devs → FTP
Accounts*. Until they're added, the workflow only checks that the build works.
To run it by hand: *Actions → Publish to SiteGround → Run workflow*.

**Anywhere else:**

```bash
npm run build                       # site at the top of a domain
BASE_PATH=/some-folder npm run build  # site inside a folder
```

That makes a plain static website in the `out/` folder. Upload it to any web host.

## Turn on accounts (optional)

Accounts let players sign in with an emailed link (no password) and keep
their progress on any device.

1. Make a free project at [supabase.com](https://supabase.com).
2. In Supabase, open **SQL Editor → New query**, paste in
   `supabase/setup.sql`, and click **Run**. That makes the `progress` table,
   locked so each player can only see their own row.
3. In **Authentication → URL Configuration**, set the Site URL to your
   game's web address, and add it under Redirect URLs too.
4. Copy `.env.example` to `.env.local` and fill in your project's URL and
   **publishable (anon) key** from **Project Settings → API**.
   Never use the `service_role` / secret key here: anything in these
   settings is visible in the browser.

## Add or change a level

Each level is one file in `content/levels/<hero>/`, like
`content/levels/writer/001.json`. Edit the file, then run:

```bash
npm run check-levels
```

It checks that every level has what the game needs and that every problem
points to a real WCAG criterion (listed in `content/wcag-criteria.json`).

A level looks like this:

```jsonc
{
  "id": "writer-001",
  "hero": "writer",            // writer | developer | designer
  "world": 1,                  // 1–10
  "number": 1,                 // 1–10 within the world
  "frame": "browser",          // browser | phone | slide | editor
  "brand": "Bean Scene Café",
  "title": "Bean Scene Café: web page review",
  "prompt": "Copy review! Tap each bit of writing on this screen that would lock someone out.",
  "accent": "#7a3e12",         // the made-up brand's color
  "url": "beanscene.example",  // shown in the browser's address bar
  "parts": [
    {
      "label": "Link", "kind": "link", "text": "Click here",
      "note": "On its own line, nothing around it",
      "isProblem": true,
      "letter": "C",           // S.C.H.I.T.: Sight, Cognition, Hearing, Interaction, Technology
      "criterion": "2.4.4",
      "why": "“Click here” on its own says nothing about where it goes…",
      "fix": "Say the destination: “See the full menu”."
    },
    {
      "label": "Button", "kind": "button", "text": "Order now",
      "isProblem": false,
      "whyItsFine": "A clear verb that says what happens."
    }
  ]
}
```

What goes in a part depends on the hero:

| Hero      | Part fields                                                    |
|-----------|----------------------------------------------------------------|
| Writer    | `label`, `kind`, `text` (plus `note`, `image`, `imageText` for alt text) |
| Developer | `code`                                                         |
| Designer  | `picture` (a small piece of HTML), `description`, `slot`       |

Writer `kind`s: `page-title`, `slide-title`, `heading`, `body`, `bullets`,
`link`, `button`, `field-label`, `instructions`, `error`, `status`,
`captions`, `alt-text`, `speaker-notes`, `footer`.

Designer `slot`s (where the picture sits): `header`, `heading`, `body`,
`footer`, and on slides `title`, `body`, `media`, `footer`.

## How the code is organised

```
app/                 the pages (Next.js App Router)
  page.jsx           Pick a hero
  map/               World map
  play/              The game screen
  how-to-play/       How to play
components/          the building blocks, one per file
  GameProvider.jsx   holds the game state, saving, sign-in, announcer, confetti
  Hud.jsx            the top bar
  PlayScreen.jsx     works out which level is on screen and reacts to taps
  Inspector.jsx      the notes column: count, tools, feedback
  ClearCard.jsx      "level cleared", Next button and the recap
  mockups/           draws a level as a browser, phone, slide or code file
lib/
  game-rules.js      all the rules (hearts, coins, potions, bosses), as plain functions
  heroes.js          heroes, worlds and bosses
  wcag.js            WCAG lookups and the S.C.H.I.T. letters
  levels.js          reads the level files at build time
  supabase.js        optional accounts
content/             the 300 levels and the WCAG criteria list
styles/              CSS, one file per block, using BEM names
supabase/setup.sql   the database table for accounts
```

CSS class names follow [BEM](https://getbem.com/):
`.block`, `.block__element`, `.block--modifier`. For example `.hud`,
`.hud__brand`, `.button--small`.

## Accessibility

The game itself aims to meet WCAG 2.2 AA. It's checked with
[axe-core](https://github.com/dequelabs/axe-core) on every level, in light and
dark mode, on phone and desktop widths.

- Every part of a mockup is a real button, so it works by mouse, touch,
  keyboard, voice control and screen reader.
- Results are announced to screen readers, and focus moves to the
  "cleared" card so the Next button is right there.
- No timers. Calm mode (on automatically if your device asks for less
  motion) turns off confetti and animation.
- The mockups break contrast on purpose. Those pictures are hidden from
  screen readers, and every one has a written description that can be
  shown on screen with **Show picture descriptions**.

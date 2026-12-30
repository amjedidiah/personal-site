# Astro Starter Kit: Minimal

```sh
npm create astro@latest -- --template minimal
```

> 🧑‍🚀 **Seasoned astronaut?** Delete this file. Have fun!

## 🚀 Project Structure

Inside of your Astro project, you'll see the following folders and files:

```text
/
├── public/
├── src/
│   └── pages/
│       └── index.astro
└── package.json
```

Astro looks for `.astro` or `.md` files in the `src/pages/` directory. Each page is exposed as a route based on its file name.

There's nothing special about `src/components/`, but that's where we like to put any Astro/React/Vue/Svelte/Preact components.

Any static assets, like images, can be placed in the `public/` directory.

## 🧞 Commands

All commands are run from the root of the project, from a terminal:

| Command                   | Action                                           |
| :------------------------ | :----------------------------------------------- |
| `npm install`             | Installs dependencies                            |
| `npm run dev`             | Starts local dev server at `localhost:4321`      |
| `npm run build`           | Build your production site to `./dist/`          |
| `npm run preview`         | Preview your build locally, before deploying     |
| `npm run astro ...`       | Run CLI commands like `astro add`, `astro check` |
| `npm run astro -- --help` | Get help using the Astro CLI                     |

## 👀 Want to learn more?

Feel free to check [our documentation](https://docs.astro.build) or jump into our [Discord server](https://astro.build/chat).

## About page facts

Established positioning lives in `src/data/profile.ts`. Availability and the AI app review offer live in `src/data/current.ts` and appear on the About page; review them when the services on offer change. Featured writing is selected using the existing `featured` metadata.

The [content review implementation report](docs/content-review-implementation-2026-10-12.md) records evidence, verification limits, and the maintenance responsibilities for each content source.

## Offline support

Production builds emit `dist/sw.js` from `integrations/service-worker/`. It precaches every built file, versioned by a hash of their contents, so each deploy installs a fresh cache and deletes the old one.

- Pages load network-first. If the network fails or takes longer than 3s, a cached copy is served. Routes that were never cached fall back to `/offline`.
- Cached pages are tagged `data-cached-copy` on `<html>`, which shows the notice in `src/components/OfflineNotice.astro` as a banner above the header. It checks every 15s, on reconnect and when the tab regains focus, and changes to "back online" once the site responds.
- The status dot after the wordmark (`src/components/FreshnessDot.astro`) shows on every cached page: grey on a saved copy, blue with a pulse once the site responds. It is display-only. Dismissing the notice (× or Esc) keeps it hidden on later saved pages for the browser session, until a fresh page loads. If the site comes back, the notice reappears with "load latest".
- Everything else (hashed `/_astro/` assets, fonts, images, icons) loads from cache first, then the network.
- Dev builds never register the worker. They also remove any worker left behind by `astro preview`, which uses the same port.

Kill switch: if a broken worker ships, build with `SW_KILL_SWITCH=1` and deploy. That build emits a `sw.js` that clears caches, unregisters itself and reloads open tabs. Its pages also stop registering the worker. Deploy a normal build afterwards to turn offline support back on.

## Holidays

`src/lib/season.ts` holds every holiday: its days, the countries that keep it, its colours in both themes, its greeting in both languages and what drifts past behind the page. A small script in `<head>` (`seasonScript`, added by `src/layouts/Base.astro`) reads the visitor's own date and time zone and dresses the page before it paints; `src/styles/global.css` mixes text, surfaces and borders from four colours per theme: the page, the accent, and the fill of the banner and main buttons with its text. Outside holidays, and without JavaScript, the site keeps its usual look.

- See any holiday on any day by adding its id to the address, for example `/?season=easter`, or `/?season=none` for the usual look.
- Visitors can turn it off under "Holiday look" in the preferences menu, which shows the setting only during a holiday. The choice is remembered in that browser.
- The drifting pieces (`src/components/SeasonDrift.astro`) appear on every page except articles and case studies, which pass `drift={false}` to `Base.astro`. They are hidden when motion is reduced, by the system or in the site's preferences menu.
- `bun test src/lib/season.test.ts` checks the dates, that no two holidays overlap and that text stays readable in every colour.

## Private feedback

Project case studies link to a project-specific feedback form; the footer links to the general form. Submissions are sent privately by the Astro `/api/feedback` endpoint, deployed as a Vercel Function. No feedback is stored in the site or a database. The form keeps the draft when a submission fails and offers a direct email link.

Configure `GMAIL_USER` and `GMAIL_APP_PASSWORD` in Vercel Project Settings → Environment Variables for each environment that should accept feedback. `FEEDBACK_TO` is optional and defaults to `GMAIL_USER`. The password must be a Google App Password from an account with 2-Step Verification, not the account password. Add the same values to ignored `.env.local` for local end-to-end testing; `.env.example` lists the names. Redeploy after changing Vercel environment variables.

The endpoint uses a honeypot, same-origin checks, and input size limits. If submission volume becomes abusive, add a Vercel Firewall rate limit scoped to `POST /api/feedback`; do not rely on in-memory counters in a serverless function. Run `node --experimental-strip-types --test tests/feedback.test.ts` to check validation and delivery behavior without sending real mail.

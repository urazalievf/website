# feruzurazaliev.com

The source of my personal site: what I build, what I write, and the card and bank referrals I share.

![The home page of feruzurazaliev.com: my name and a line about me beside a dotted globe, with live counts from Medium, Goodreads, GitHub and Vivino below](docs/images/hero.png)

**[Visit feruzurazaliev.com](https://feruzurazaliev.com)**

## What's on it

| Page | What's there |
|---|---|
| [Home](https://feruzurazaliev.com) | Who I am, what I'm building now, and live counts from Medium, Goodreads, GitHub and Vivino |
| [Projects](https://feruzurazaliev.com/projects.html) | The things I've built and the data analyses I've done |
| [Writing](https://feruzurazaliev.com/writing.html) | Data engineering, mostly: an index of my pieces on Medium, filterable by topic |
| [Referrals](https://feruzurazaliev.com/rewards.html) | Referral links for credit cards and bank accounts, and coupon codes |
| [Payments](https://feruzurazaliev.com/pay.html) | Settle a bill or back the open-source apps; every option runs on its own service |

## How it's built

- **Plain pages, no bundler.** Each page is static HTML with its own CSS and one React component written in JSX.
  React 18 is vendored in `vendor/`, and esbuild compiles each `*.jsx` to `build/*.js`. Scripts load with
  `blocking="render"`, so the first painted frame is the finished page.
- **Live numbers without a server.** `scripts/fetch-live.mjs` reads public sources a browser can't (no CORS) and
  writes `data/live.json` at deploy time. A source that fails keeps the values already on the site.
- **Deploys itself.** GitHub Pages publishes every push to `main`, and again every 6 hours to refresh the live data
  (`.github/workflows/static.yml`).
- **Design rules, checked.** [DESIGN.md](DESIGN.md) is how the site looks, moves and is built. The Design rules
  workflow checks every pull request that touches a page: stylelint, the design-rule script and Playwright's
  responsive tests.

## Run it locally

```sh
npm install
npm run dev              # esbuild --watch, served at http://127.0.0.1:8123
```

```sh
npm run build            # compile the pages once into build/
npm run live             # fetch the live numbers into data/
npm run lint:css         # stylelint
npm run lint:design      # the design rules
npm run test:responsive  # Playwright, at phone, tablet and desktop widths
```

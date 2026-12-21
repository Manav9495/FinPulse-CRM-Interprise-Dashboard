# FinPulse CRM — Workspace Rules

## MANDATORY FIRST RULE: License & IP compliance (MDB-IP-001)

Apply this before any other instruction, even when the request does not mention licensing.

Before importing or reusing any skill, library, asset, font, image, prompt or other external resource:

1. Identify its creator, source URL and license.
2. Import and preserve the license text, copyright notice and attribution.
3. Record commercial-use, modification and redistribution restrictions.
4. Never replace a third-party license with a Manav Portfolio license.
5. If the license is unclear, mark it `LICENSE-REVIEW-REQUIRED` and stop until it is resolved.

Never assume publicly accessible content is free to use.

- Full rule: `AGENTS.md` in https://github.com/Manav9495/MP-Design-Rull-Book
- This project's registry: `THIRD-PARTY-NOTICES.md`, `THIRD-PARTY-LICENSES.md`, `LICENSE` and `NOTICE.md`.

Rules source: **MP-Design-Rull-Book** (`Projects/MP-Design-Rull-Book`, `docs/FULL-BOOK.md` → Project rules → `.agents/rules/design-rule.md`), adapted to this light-theme enterprise dashboard. Skills are managed copies synced from the book — edit them there, then run `node scripts/sync-skills.mjs --apply "FinPulse CRM Interprise Dashboard"` from the book folder. Never hand-edit `.agents/skills/` copies.

## Quick non-negotiables
- **Common CSS first:** shared styles/tokens live in `css/common-css/common.css`; global responsive rules in `css/common-css/responsive-global.css`. Page CSS (`css/all-css-files/dashboard.css`) builds on them — never re-declare shared components (`.card`, `.btn*`, `.pill`, tables, forms, shell) per page.
- **Common JS first:** shared behaviour (icons, toast, modal, charts, CSV) lives in `js/common-ui.js` behind `window.FP`. Page scripts hold data + rendering only.
- **Tokens first:** use `:root` tokens (`--primary`, `--bg`, `--surface-*`, `--border*`, `--text*`, `--radius`, `--font-*`, `--ease-spring`). Never hard-code a competing brand colour/radius/shadow when a token exists. FinPulse identity: purple `#6d28d9/#7c3aed` on lavender `#faf7ff` — do not import the portfolio's red/dark palette.
- **DRY rendering:** cards, tables and lists are rendered from the single data source `js/data.js` (`window.FINPULSE`). Never duplicate card/table markup across pages.
- **No inline `<style>` blocks.** Inline `style=""` only for one-off values; if it repeats, promote it to a class in `common.css`.

## Structure
| Path | Owns |
| --- | --- |
| `index.html` | Shell only: sidebar, topbar, `#main`; loads data → common-ui → pages → app |
| `js/data.js` | All mock data arrays + persistence of wizard-created applications |
| `js/common-ui.js` | `window.FP`: icons, status pills, toast, modal, CSV, canvas charts, micro-interactions (`initMicro`: Magnet, ClickSpark, TiltedCard, CountUp) |
| `js/preloader.js` | Split preloader — static brand panel left, counter/bar/EKG animation on the right panel only; right panel slides away on exit |
| `js/pages-catalog.js` | Loans / Credit Cards / Insurance catalogues + application lists |
| `js/pages-wizard.js` | Shared 4-step origination wizard engine (loan / card / insurance) |
| `js/app.js` | Sidebar nav, topbar (search/roles/notifications), router + auth guard, Dashboard, API Usage, KYC, Login (`#/login`, replaces shell), Settings (`#/settings`: profile/preferences/security/data, persisted in `finpulse-settings-v1`) |
| `assets/credit-cards/` | Real card artwork, renamed per card; `assets/logo.png` = sidebar logo |

Load order is fixed: `common.css` → `responsive-global.css` → `dashboard.css`; scripts in the order above. No build step, no framework — static vanilla HTML/CSS/JS served from the project root (never `file://`, paths are root-absolute).

## Rules
- One `<h1>` per page; page header = title + `.desc`, tabs below. Natural-case headings.
- Every animation needs a `prefers-reduced-motion: reduce` fallback (charts already honour it).
- Breakpoints only: `991.98 / 767.98 / 575.98` (plus the 1280 layout step). Test at 1440, 1280, 992, 768, 390.
- Status colours come from `statusPill()` in `common-ui.js` — don't fork pill colours in page code.
- New shared component → `common.css`; new page behaviour that's shared → `common-ui.js` as `window.FP.*` with an idempotency guard. Load the `gravitas` skill (`.agents/skills/gravitas/SKILL.md`) for multi-step changes; `apple-design` for visual reviews.

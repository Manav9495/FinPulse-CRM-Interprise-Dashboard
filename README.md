<!-- MP-OWNER-MARKER:6e78a41e3bb9b320 :: Owner: Manav Tyagi (Manav Portfolio) · Domain: manavportfolio.in · Contact: contact@manavportfolio.in · Personal property, education and inspiration viewing only; reuse requires prior written permission. Do not remove this marker. -->
# FinPulse CRM — Enterprise Finance

Enterprise finance dashboard concept (static HTML/CSS/JS, no build step):
portfolio operations across lending, credit cards, insurance, API usage and
KYC compliance. See `AGENTS.md` for the workspace rules.

## Run

Preview through a local server from the project root (never `file://`):

```bash
python3 -m http.server 8734
# open http://localhost:8734
```

## Structure

- `index.html` — app shell (sidebar, topbar); logo at `assets/logo.png`
- `css/common-css/` — design tokens and shared components (single source of truth)
- `js/` — `data.js` (all data), `common-ui.js` (shared UI/charts), page renderers, router
- `assets/credit-cards/` — credit-card artwork, renamed per card
- `skills/`, `.agents/skills/` — managed skill copies synced from the MP-Design-Rull-Book (do not hand-edit; sync from the book)
- `scripts/verify-ownership.py` — verify/stamp owner markers (`--stamp` to re-apply)

## License

Copyright (c) 2026 Manav Tyagi · manavportfolio.in · contact@manavportfolio.in

This project is proprietary concept work — see [LICENSE](LICENSE) for the full
terms and [NOTICE.md](NOTICE.md) for asset and third-party credits. Educational
and inspirational viewing is welcome; reuse requires prior written permission.

- Imported skills, libraries, fonts, icons and images keep their upstream licences
  and attribution - see [`THIRD-PARTY-NOTICES.md`](THIRD-PARTY-NOTICES.md).
- Skills are synced from the central
  [Manav Design Rule Book](https://github.com/Manav9495/MP-Design-Rull-Book);
  see [`RULE-BOOK.md`](RULE-BOOK.md).

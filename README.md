# 📚 The Somatic Library — Author Storefront Website

> **A high-converting, dark-luxury book storefront for author Tarun Mankar.**  
> Built with vanilla HTML + CSS + JavaScript. Zero frameworks. Zero build tools.  
> Add a new book in 10 seconds by editing one JSON file.

---

## 🗂️ Clean 5-Pillar Project Structure

```
The-Somatic-Library/
│
├── public/                  ← LIVE WEBSITE (Firebase `"public": "public"` — zero extra files deployed)
│   ├── index.html, quiz.html, articles.html, about.html, contact.html, privacy.html, terms.html
│   ├── style.css, app.js, books_data.json, sitemap.xml, robots.txt
│   ├── books/*.html         ← 17 auto-generated book sales pages
│   ├── articles/*.html      ← 17 symptom-based SEO articles
│   ├── covers/*.jpg         ← 2D flat covers (OG/Schema)
│   ├── covers/3d/*.webp     ← Compressed 3D WebP covers (Books 01–22 ready)
│   ├── assets/articles/     ← 17 editorial 3D blog banners (WebP)
│   └── analytics/track.js   ← Public store-click & quiz event tracker
│
├── tools/                   ← Build, 3D WebP compressor, books_content.json & 10-point QA engine
├── analytics/               ← GA4 (567495606) + Search Console API scripts & weekly reports
├── promotion/               ← Unified growth playbooks: master-plan/, seo-strategy/, social/
├── docs/                    ← Book catalog JSON & 01–17 book briefs
├── studio_raw/              ← Uncompressed raw studio masters (Gitignored)
└── 🔴_WEEKLY_AUDIT_AND_PROMPTS.txt, AGENTS.md, README.md, firebase.json
```

---

## 🧠 Architecture Overview

This project follows a **data-driven architecture**:

```
books_data.json  ──→  app.js reads it  ──→  Dynamically renders book cards & modals
```

- `app.js` fetches `books_data.json` on page load
- If `fetch()` fails (e.g., local `file://` protocol, CORS), it falls back to **inline embedded data** inside `app.js` itself
- This means the site works **both locally (double-click index.html)** and when **deployed on any host**

### Data Flow Diagram

```
User opens index.html
        │
        ▼
app.js: DOMContentLoaded
        │
        ├──→ fetch('books_data.json')
        │         ├── SUCCESS → use JSON data
        │         └── FAIL   → use INLINE_DATA fallback in app.js
        │
        ▼
renderBooks(allBooks)  →  injects HTML cards into #books-grid
        │
        ├──→ filterBooks(category)  →  shows/hides cards
        ├──→ search input listener  →  filters by keyword
        └──→ openModal(bookId)      →  shows buy options popup
```

---

## 📄 File-by-File Reference

### 1. `books_data.json` — The Only File You Need to Edit

This is the **single source of truth** for all book data.

**Top-level structure:**
```json
{
  "author": { ... },   ← Author info, stats, profile links
  "books": [ ... ]     ← Array of book objects
}
```

**Book object structure:**
```json
{
  "id": 1,                          ← Unique integer (increment for new books)
  "title": "Book Title",            ← Full book title
  "subtitle": "Short subtitle",     ← Displayed under title on card
  "hook": "Emotional hook line?",   ← The #1 conversion driver — make it visceral
  "hook_sub": "Follow-up line.",    ← Optional second hook sentence
  "description": "Full paragraph.", ← Shown in the buy modal
  "category": "anxiety",            ← Filter key: anxiety | burnout | focus | money | emotional
  "category_label": "Display Name", ← Shown as badge on card
  "cover": "covers/filename.jpg",   ← Relative path to cover image
  "keywords": ["word1", "word2"],   ← Used by the search bar
  "links": {
    "amazon_ebook":      "https://www.amazon.com/dp/ASIN",
    "amazon_paperback":  "https://www.amazon.com/dp/PAPERBACK_ASIN",
    "google_ebook":      "https://play.google.com/store/books/details/...",
    "google_audio":      "https://play.google.com/store/audiobooks/details?id=...",
    "elevenreader":      "https://elevenreader.io/audiobooks/..."
  }
}
```

> ⚠️ **Important:** If `app.js` is also updated (for new categories or features), you must **also update the `INLINE_DATA` constant** at the top of `app.js` to keep the local fallback in sync.

---

### 2. `index.html` — Page Structure

The HTML is divided into these sections (in order):

| Section | ID | Description |
|---|---|---|
| Animated background | `.bg-orbs` | 3 floating gradient blobs (CSS only) |
| Navigation bar | `#navbar` | Fixed top bar, scrolls to gold border |
| Hero | `#hero` | Title, tagline, CTA buttons, platform links |
| Stats bar | `#stats-bar` | Books count, audiobooks, platforms, rating |
| Books section | `#books` | Search bar + filter tabs + dynamic grid |
| Author section | `#author` | Bio + 3 platform profile links |
| Footer | `#footer` | Copyright + platform links |
| Buy modal | `#modal-overlay` | Popup with 5 buy options, opened by JS |

**Key IDs used by `app.js`:**
- `#books-grid` — where book cards are injected
- `#search-input` — search text input
- `#search-clear-btn` — clear button for search
- `#filter-tabs` → `.filter-btn[data-filter]` — category filter buttons
- `#modal-overlay`, `#buy-modal` — the buy popup
- `#modal-cover`, `#modal-title`, `#modal-hook`, `#modal-desc`, `#buy-grid` — modal content slots

---

### 3. `style.css` — Design System

**CSS Variables (`:root`):**
```css
--bg-deep       /* #080a10 — main page background */
--bg-card       /* semi-transparent card background */
--bg-glass      /* glassmorphism surface */
--border        /* subtle white border */
--border-glow   /* amber/gold glow border */
--gold          /* #d4af37 — primary accent color */
--gold-light    /* #f0d060 — lighter gold for gradients */
--gold-dim      /* rgba gold — used for hover backgrounds */
--text-bright   /* #f5f0e8 — primary text */
--text-mid      /* #a8a0b8 — secondary text */
--text-dim      /* #5a5470 — muted text */
--violet        /* #7c5cbf — used in background orbs */
--radius-*      /* 8px / 16px / 24px / 32px */
--shadow-card   /* deep card shadow */
--shadow-glow   /* gold ambient glow */
--transition    /* cubic-bezier smooth transition */
```

**Typography:**
- Headings: `'Playfair Display'` (Google Fonts — serif, premium feel)
- Body/UI: `'Outfit'` (Google Fonts — modern geometric sans)

**Key CSS sections (use ctrl+F to find):**
- `/* ── Animated Background Orbs ── */`
- `/* ── NAVBAR ── */`
- `/* ── HERO ── */`
- `/* ── STATS BAR ── */`
- `/* ── BOOKS SECTION ── */`
- `/* Book Card */`
- `/* ── MODAL ── */`
- `/* ── RESPONSIVE ── */`

---

### 4. `app.js` — JavaScript Logic

**Key functions:**

| Function | Purpose |
|---|---|
| `loadBooks()` | Fetches `books_data.json`; falls back to `INLINE_DATA` |
| `renderBooks(books)` | Generates all book card HTML and injects into `#books-grid` |
| `filterBooks(category)` | Filters by category string, updates active tab UI |
| `applyFilters()` | Combines current filter + search query and calls `renderBooks()` |
| `openModal(bookId)` | Finds book by ID, populates modal fields, shows overlay |
| `buildBuyOptions(links)` | Returns HTML string of 5 buy option rows for the modal |
| `closeModal()` | Hides modal overlay, restores body scroll |
| `initSearch()` | Attaches `input` listener to `#search-input` |
| `initNavScroll()` | Adds `.scrolled` class to navbar when page scrolls past 40px |
| `updateStats(stats)` | Updates stat numbers in the stats bar |
| `clearSearch()` | Resets search input and re-renders all books |

**`INLINE_DATA` constant** — At the top of `app.js`, this is a full copy of `books_data.json` embedded directly. This ensures the site works on `file://` protocol (double-click preview) where `fetch()` is blocked by CORS.

> 🔁 **Keep `INLINE_DATA` in sync with `books_data.json`** when adding new books!

---

## 👤 Author: Tarun Mankar

| Platform | URL |
|---|---|
| Amazon Author Store | https://www.amazon.com/stores/Tarun-Mankar/author/B0BTBLH2SN |
| ElevenReader Hub | https://elevenreader.io/authors/tarun-mankar-audiobooks/i0rp0wAezs9Jt1lGd2un |
| Google Play Books | https://play.google.com/store/search?q=Tarun+Mankar&c=books |
| Instagram | https://instagram.com/the.somatic.library |
| Facebook | https://www.facebook.com/the.somatic.library/ |

---

## 📚 Live Published Catalog (`17` Books Across All `5` Platforms)

Every book below (`01–17`) is live across **Amazon Kindle**, **Amazon Paperback**, **Google Play Books**, **Google Play Audiobook**, and **ElevenReader**, with dedicated book pages under `public/books/{slug}.html`, 3D WebP covers under `public/covers/3d/`, and companion SEO articles under `public/articles/`.

- Source of truth for live books: `public/books_data.json`
- Full catalog reference table (`01–17` + descriptions): [docs/README.md](./docs/README.md)

*(Pre-compressed 3D WebP covers for upcoming Books `18–22` — `intimacy_armor.webp`, `unruly_brain.webp`, `good_child_trap.webp`, `nervous_stomach.webp`, `grief_hold.webp` — are already stored in `public/covers/3d/`.)*

---

## ➕ How to Add a New Book (`18–22` etc.)

See [AGENTS.md](./AGENTS.md) and [🔴_WEEKLY_AUDIT_AND_PROMPTS.txt](./%F0%9F%94%B4_WEEKLY_AUDIT_AND_PROMPTS.txt) for exact AI prompts and steps. Short version:

1. Ensure 2D JPG (`public/covers/new_book.jpg`) and 3D WebP (`public/covers/3d/new_book.webp`) exist.
2. Add the book object (`slug`, `cover`, `cover_3d`, and all 5 store URLs) to `public/books_data.json`.
3. Add protocols, FAQs, and related links to `tools/books_content.json`.
4. Add the static card to `public/index.html`, the clean `/{slug}` `301` redirect to `firebase.json`, and the companion SEO article + 3D blog banner (`python tools/gen_3d_assets.py`) to `public/articles.html`.
5. Run:
   ```bash
   python tools/build.py
   ```
   This automatically syncs `public/app.js` (`INLINE_DATA`), all book counts across `public/`, regenerates `public/books/*.html` + `public/sitemap.xml`, and runs the 10-point QA check (`tools/qa.py`).

---

## 🎨 Book Categories (`5` Filter Tabs)

| `category` value | `category_label` | Live Count |
|---|---|---:|
| `anxiety` | Anxiety &amp; Attachment | 6 |
| `burnout` | Burnout &amp; Energy | 4 |
| `emotional` | Emotional Regulation | 4 |
| `focus` | Dopamine &amp; Focus | 2 |
| `money` | Money &amp; Scarcity | 1 |

---

## 🚀 Local Preview, Audit & Deployment

```bash
# Local preview (serves from public/)
firebase serve --only hosting --port 5000

# Run QA only
python tools/qa.py

# Weekly GA4 (567495606) + Search Console API audit
python analytics/fetch_google_data.py

# Deploy live website (deploys ONLY public/ — 110 files)
firebase deploy --only hosting
```

---

## 🔧 Common Maintenance Tasks

| Task | What to edit |
|---|---|
| Add/edit book links, ratings, hooks | `public/books_data.json` → run `python tools/build.py` |
| Edit book page protocols/FAQs/template | `tools/books_content.json` or `tools/templates/book.html` → run `python tools/build.py` |
| Regenerate 3D covers & blog banners | `tools/gen_3d_assets.py` (reads `studio_raw/`) |
| Change styling / colors | `public/style.css` (`:root` CSS variables) |
| Weekly SEO & CTR audit | `python analytics/fetch_google_data.py` → check `analytics/reports/` |

---

*Made for Tarun Mankar — The Somatic Library*

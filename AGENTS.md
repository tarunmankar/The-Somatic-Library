# AGENTS.md — AI Assistant Context File
# The Somatic Library — Tarun Mankar's Book Storefront

This file is specifically written for AI coding assistants (Claude, Gemini, GPT, etc.)
to understand this codebase instantly without reading every file.

---

## PROJECT IDENTITY

- **Project name:** The Somatic Library
- **Owner/Author:** Tarun Mankar
- **Purpose:** Author storefront website selling somatic psychology books & audiobooks
- **Tech:** Pure HTML + CSS + Vanilla JavaScript (NO frameworks, NO build tools, NO npm)
- **Hosting target:** GitHub Pages, Netlify, or Vercel (static hosting)

---

## ABSOLUTE RULES — READ BEFORE MAKING CHANGES

1. **DO NOT introduce React, Vue, Angular, or any framework.** This is intentionally vanilla JS.
2. **DO NOT add npm/package.json/node_modules.** No build process allowed.
3. **DO NOT use TailwindCSS.** Custom CSS with CSS variables is the design system.
4. **ALWAYS keep `public/books_data.json` AND `INLINE_DATA` in `public/app.js` in sync** (running `python tools/build.py` handles this automatically).
5. **DO NOT break the fallback mechanism** in `loadBooks()` — it's essential for local previewing.
6. **Preserve all CSS variable names** in `:root` — they are referenced throughout the file.
7. **NEVER use `mybook.to` or any URL shortener.** Amazon links MUST ALWAYS be direct official URLs: `https://www.amazon.com/dp/{ASIN}`. This is a strict inviolable rule.

---

## CODEBASE MAP (5 Clean Pillars)

```text
1. LIVE WEBSITE (`public/` — Deployed as Firebase Web Root `/`)
   public/index.html, quiz.html, articles.html, about.html, contact.html, privacy.html, terms.html
   public/style.css, public/app.js, public/books_data.json, public/sitemap.xml, public/robots.txt
   public/books/*.html          ← 17 generated book pages
   public/articles/*.html       ← 17 companion SEO articles
   public/covers/*.jpg          ← 2D flat covers (OG/Schema & fallback)
   public/covers/3d/*.webp      ← Compressed transparent 3D WebP covers (all 22 ready)
   public/assets/articles/*.webp← Editorial 3D blog banners (<75 KB WebP)
   public/analytics/track.js    ← Public GA4/GTM store click tracker

2. BUILD & QA TOOLS (`tools/` — Not deployed)
   tools/build.py               ← Auto-syncs counts + INLINE_DATA, renders public/books/*.html & sitemap.xml
   tools/qa.py                  ← Automated 10-point QA check suite
   tools/gen_3d_assets.py       ← Compresses studio_raw mockups -> public/covers/3d/*.webp & blog banners
   tools/books_content.json     ← Per-book protocols, FAQs, related links
   tools/templates/book.html    ← Shared book page shell

3. ANALYTICS & API AUDIT HUB (track.js public; CSVs/scripts/credentials Firebase ignored; credentials gitignored)
   analytics/fetch_google_data.py  ← Pulls live GA4 (567495606) + Search Console via Service Account
   analytics/weekly_audit.py       ← Generates dated reports in analytics/reports/
   analytics/gsc/, analytics/ga4/  ← API CSV snapshots

4. PROMOTION STRATEGY HUB (Firebase ignored)
   promotion/README.md             ← Master promotion index & active links
   promotion/master-plan/          ← 00–09 core growth blueprints
   promotion/seo-strategy/         ← Google Discover & symptom SEO playbook
   promotion/social/               ← Instagram (@the.somatic.library), Facebook & WhatsApp guides

5. BOOK DOCS & RAW STUDIO MASTERS (Firebase ignored; studio_raw/ gitignored)
   docs/                 ← Book catalog reference JSON & 01–17 book markdown briefs
   studio_raw/           ← Heavy uncompressed studio PSD/PNG/JPG covers & 3D mockups
```

---

## CRITICAL: DUAL DATA SOURCE PATTERN

`app.js` has a built-in dual data source:

```javascript
// PRIMARY: fetches from books_data.json (works on deployed servers)
const res = await fetch('books_data.json');

// FALLBACK: INLINE_DATA constant at top of file (works on local file:// protocol)
const INLINE_DATA = { author: {...}, books: [...] };
```

**Why this exists:** Browsers block `fetch()` on `file://` protocol (CORS). The inline fallback
makes the site work when a user simply double-clicks `index.html`.

**Implication:** When you add a new book, you MUST update BOTH sources.

---

## BOOK OBJECT SCHEMA (books_data.json)

```typescript
interface Book {
  id: number;                    // Unique integer, auto-increment
  title: string;                 // Full book title
  subtitle: string;              // Short descriptor shown on card
  hook: string;                  // Visceral emotional question (the main CRO hook)
  hook_sub: string;              // Follow-up hook sentence
  description: string;           // 2-3 sentences, shown in buy modal
  category: "anxiety" | "burnout" | "focus" | "money" | "emotional";  // Filter key
  category_label: string;        // Human-readable badge text
  cover: string;                 // Relative path: "covers/filename.jpg"
  keywords: string[];            // For search bar matching
  links: {
    amazon_ebook: string;        // amazon.com/dp/ universal direct link
    amazon_paperback: string;    // amazon.com/dp/ direct link
    google_ebook: string;        // play.google.com/store/books/details/...
    google_audio: string;        // play.google.com/store/audiobooks/details?id=...
    elevenreader: string;        // elevenreader.io/audiobooks/...
  }
}
```

---

## KEY JAVASCRIPT FUNCTIONS

### `loadBooks()` — async
- Tries `fetch('books_data.json')`, parses JSON
- On failure, uses `INLINE_DATA` constant
- Calls `renderBooks()` and `updateStats()`

### `renderBooks(books: Book[])` — sync
- Clears `#books-grid` innerHTML
- Maps books to card HTML template strings
- Injects via innerHTML
- Shows `#no-results` if array is empty

### `filterBooks(category: string)` — sync
- Updates `.filter-btn.active` class
- Sets `activeFilter` global
- Calls `applyFilters()`

### `applyFilters()` — sync
- Filters `allBooks` by `activeFilter` AND `searchQuery`
- Calls `renderBooks()` with result

### `openModal(bookId: number)` — sync
- Finds book in `allBooks` by id
- Populates `#modal-cover`, `#modal-title`, `#modal-hook`, `#modal-desc`
- Calls `buildBuyOptions(book.links)` → injects into `#buy-grid`
- Shows `#modal-overlay` by adding `.open` class

### `closeModal()` — sync
- Removes `.open` from `#modal-overlay`
- Restores `document.body.style.overflow`

---

## KEY HTML IDs (for DOM manipulation)

| ID | Element | Purpose |
|---|---|---|
| `#navbar` | `<nav>` | Gets `.scrolled` class on scroll |
| `#books-grid` | `<div>` | Target for renderBooks() injection |
| `#search-input` | `<input>` | Search text field |
| `#search-clear-btn` | `<button>` | Clear search, shown/hidden by JS |
| `#filter-tabs` | `<div>` | Container of filter buttons |
| `#modal-overlay` | `<div>` | Full-screen modal backdrop |
| `#buy-modal` | `<div>` | Modal content box |
| `#modal-cover` | `<img>` | Book cover in modal |
| `#modal-title` | `<h3>` | Book title in modal |
| `#modal-hook` | `<p>` | Hook quote in modal |
| `#modal-desc` | `<p>` | Description in modal |
| `#buy-grid` | `<div>` | Container for buy option links |
| `#no-results` | `<div>` | Shown when search has 0 results |
| `#stat-books` | `<span>` | Books count in stats bar |
| `#stat-audio` | `<span>` | Audiobooks count in stats bar |

---

## CSS DESIGN SYSTEM

### Color Palette (CSS Variables)
```
--bg-deep:      #080a10   (page background)
--gold:         #d4af37   (PRIMARY accent — all CTAs, highlights)
--gold-light:   #f0d060   (gradient top end)
--gold-dim:     rgba(212,175,55,0.15)  (hover backgrounds)
--text-bright:  #f5f0e8   (primary text)
--text-mid:     #a8a0b8   (secondary text)
--text-dim:     #5a5470   (muted/placeholder text)
--border-glow:  rgba(212,175,55,0.3)  (hover borders)
```

### Key CSS Patterns
- **Glassmorphism:** `background: rgba(255,255,255,0.06); backdrop-filter: blur(12px);`
- **Smooth hover lift:** `transform: translateY(-6px);` on `.book-card:hover`
- **Gold gradient button:** `background: linear-gradient(135deg, #c9a227, #e8c84a);`
- **Animated background:** `.orb` elements use `@keyframes drift` with blur filter

---

## BOOK COVER IMAGE SOURCE

Covers are downloaded from Google Play Books at high resolution:

```
https://play.google.com/books/publisher/content/images/frontcover/{GOOGLE_BOOK_ID}?fife=w1200-h1800
```

Where `GOOGLE_BOOK_ID` = the `id=` param from the Google Play Books URL.

**Example:**
- Google Play URL: `https://play.google.com/store/books/details/...?id=QvkZEgAAQBAJ`
- Cover download URL: `https://play.google.com/books/publisher/content/images/frontcover/QvkZEgAAQBAJ?fife=w1200-h1800`

**PowerShell to download:**
```powershell
$headers = @{ "User-Agent" = "Mozilla/5.0 (Windows NT 10.0; Win64; x64)" }
Invoke-WebRequest -Uri "COVER_URL" -Headers $headers -OutFile "covers\book_name.jpg"
```

---

## AUTHOR STORE LINKS

| Platform | URL |
|---|---|
| Amazon Author Store | https://www.amazon.com/stores/Tarun-Mankar/author/B0BTBLH2SN |
| Google Play Books | https://play.google.com/store/search?q=Tarun+Mankar&c=books |
| ElevenReader Author Hub | https://elevenreader.io/authors/tarun-mankar-audiobooks/i0rp0wAezs9Jt1lGd2un |

---

## HOW TO ADD A NEW BOOK & COMPANION ARTICLE (AI TASK STEPS)

When the user says "add Book 7", "nai book add karo", or provides links for upcoming books:

**Step 1: Download High-Res Cover Image**
```powershell
$headers = @{ "User-Agent" = "Mozilla/5.0" }
Invoke-WebRequest -Uri "https://play.google.com/books/publisher/content/images/frontcover/{ID}?fife=w1200-h1800" -Headers $headers -OutFile "public\covers\new_book.jpg"
```

**Step 2: Update Data Sources (Dual Data Source Pattern)**
- Only add a book to `"books"` when it is **live on ALL platforms** (Amazon Kindle, Paperback, Google Play eBook & Audio, ElevenReader).
- Append new book object (with `"slug"`, `"cover"`, `"cover_3d"`) to `public/books_data.json` (`"books"` array). Running `python tools/build.py` automatically syncs `author.stats`, `INLINE_DATA` in `public/app.js`, and all static counts (`Catalog (N)`, hero CTA, filter tabs, stats bar) across every page.
- Add the static `.book-card` to `public/index.html` `#books-grid` (linking title & `Full Protocols →` to `/books/{slug}`).
- Ensure Amazon links are strictly official direct URLs: `https://www.amazon.com/dp/{ASIN}` (NEVER use mybook.to or shorteners).

**Step 3: Create Dedicated Book Sales Page (`public/books/{slug}.html`) — via JSON generator & QA**
- Add the new book's page-only copy to `tools/books_content.json` under its slug (`seo_keywords`, `protocols_intro`, `protocols[]`, `faqs[]`, `related[]`), then run `python tools/build.py` (use `--check` for a dry run, or `python tools/qa.py` for QA only). It auto-syncs `INLINE_DATA` & all book counts everywhere, regenerates every `public/books/{slug}.html` from `public/books_data.json` + `tools/books_content.json` + `tools/templates/book.html`, rebuilds `public/sitemap.xml`, and runs all 10 automated QA checks.
- Never hand-edit `public/books/{slug}.html` for shared sections; edit the JSON or the template and rebuild.
- Each generated page contains:
  - Clean extensionless canonical (`https://www.somatic-library.com/books/{slug}`) + apex-to-www redirect.
  - JSON-LD `Book` + `Offer` (`$4.99` Kindle, `$11.99` Paperback) + `BreadcrumbList`.
  - Calm official edition strip (`OFFICIAL EDITION · INSTANT GLOBAL ACCESS`), no fake countdown timer.
  - **All 5 live buy buttons** (Amazon Kindle, Paperback, Google Play Books, Google Play Audiobook, ElevenReader).
  - Core Somatic Protocols, 3 FAQs, and **Related Somatic Guides & Books** internal link mesh.
- Add `{ "source": "/{slug}", "destination": "/books/{slug}", "type": 301 }` to `firebase.json` (never create separate folders).

**Step 4: Write Companion SEO Somatic Article**
- Create `public/articles/{article-slug}.html` addressing the book's core visceral emotional hook.
- Include complete JSON-LD Schema (`BlogPosting`, `FAQPage`, `BreadcrumbList`).
- Include the high-converting in-article book buy box (with Amazon `₹480`/`$4.99`, ElevenReader, and `/books/{slug}` link) + interactive 4-item FAQ section.

**Step 5: Generate Compressed 16:9 3D Editorial Banner**
- Save lightweight WebP (< 75 KB) to `public/assets/articles/{img_slug}.webp` (using `tools/gen_3d_assets.py` after adding the card to `public/articles.html`).

**Step 6: Integrate into Article Hub, Filter Tabs & QA Verification**
- Add article card with `data-category="..."` to `public/articles.html` inside `.articles-grid`, and update the matching category pill count in `#article-filter-tabs`.
- Run `python tools/build.py` (auto-syncs `Catalog (N)`, filter tabs, stats, `INLINE_DATA`, book pages, `public/sitemap.xml`, and runs `tools/qa.py` end-to-end). Fix any reported QA failure before previewing.

**Step 7: Localhost Verify First (NEVER Commit/Push/Deploy Unverified)**
- Preview on `http://localhost:5000/` (`firebase serve --only hosting --port 5000`) and wait for user approval before running:
```bash
git add . && git commit -m "feat: add Book X and companion SEO article" && git push origin main
firebase deploy --only hosting
```

---

## DEPLOYMENT

```bash
# Firebase Hosting
firebase deploy --only hosting

# GitHub Pages
git add . && git commit -m "Update site" && git push

# Netlify drag & drop: netlify.com → drag folder
# Vercel: npx vercel deploy
```

No build needed. Upload folder as-is.

---

## WHAT NOT TO DO

- ❌ Don't add a backend/API
- ❌ Don't add a database
- ❌ Don't add authentication
- ❌ Don't minify/bundle files (keep readable for easy editing)
- ❌ Don't use external CSS frameworks
- ❌ Don't change the `file://` fallback mechanism
- ❌ Don't remove element IDs (used for testing and automation)

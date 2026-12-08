# 📊 Analytics & Search Console Weekly Audit Hub (`analytics/`)

This folder tracks weekly data from **Google Search Console (Webmaster)** and **Google Analytics (GA4)** so we can continuously audit rankings, CTR, and store clicks across all **17 live books, 17 articles, and `/quiz`**.

*(Note: `analytics/gsc/`, `analytics/ga4/`, `analytics/reports/`, and `*.py` / `*.md` / `*.csv` are ignored by `firebase.json` so only `/analytics/track.js` is served publicly.)*

## 1. Installed Live Tracking
- **Google Tag Container:** `GTM-5V9GMSVX` (GA4 Property `567495606`)
- **Click & Quiz Event Tracker:** `/analytics/track.js` tracks `outbound_store_click` (`amazon_in`, `amazon_com`, `elevenreader`, `google_play_books`, `google_play_audio`) + `quiz.html` pushes `quiz_completed`.

## 2. Weekly Audit Routine (Every Monday / Weekend — 2 Minutes)
1. **Google Search Console (`https://search.google.com/search-console`):**
   - Open `www.somatic-library.com` → **Performance → Last 28 days** → **Export → Download CSV** (unzip `Queries.csv` and `Pages.csv` into `analytics/gsc/`).
2. **Google Analytics 4 (`p546791034`):**
   - Open **Reports → Engagement → Events** and **Pages and screens** → **Share → Download CSV** into `analytics/ga4/`.
3. **Run Automated Audit:**
   ```bash
   python analytics/weekly_audit.py
   ```
   This generates a dated report in `analytics/reports/YYYY-MM-DD-weekly-audit.md` flagging:
   - High-impression / Low-CTR (`< 3%`) titles to rewrite
   - Page-2 keywords (position `8–20`) to boost with FAQs & internal links
   - Sitemap URLs with `0` impressions needing indexing
   - `outbound_store_click` & `quiz_completed` conversion performance
4. **Apply Improvements:** Tell Antigravity: *"analytics/reports me latest weekly audit dekh kar low-CTR pages aur page-2 keywords improve karo."*

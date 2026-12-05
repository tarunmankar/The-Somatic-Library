# 📊 Analytics & Search Console Hub (`analytics/`)

This folder stores exported reports from **Google Search Console (Webmaster)** and **Google Analytics (GA4)** so we can continuously audit, repair, and improve rankings across all 14 books and 14 companion articles.

## 1. Installed Tracking
- **Google Tag Container:** `GTM-5V9GMSVX` (Property `p546791034`)
- **Click Event Tracker:** `/analytics/track.js` tracks `outbound_store_click` (`amazon_in`, `amazon_com`, `elevenreader`, `google_play_books`, `google_play_audio`).

## 2. How to Add Search Console / GA4 Exports
1. Open [Google Search Console](https://search.google.com/search-console) → **Performance** → click **Export → Download CSV**.
2. Drop the CSV/ZIP files into `analytics/gsc/` (e.g., `Queries.csv`, `Pages.csv`).
3. Ask Antigravity: *"analytics folder ka naya GSC data analyze karke low-CTR pages aur keywords repair karo."*

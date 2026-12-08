# STORE LINKS, RETAILER ROUTING & UTM TRACKING ARCHITECTURE

---

## 1. Strategic Rule: "Never Leak Traffic Blindly Out of Your Owned Hub"

Right now, your live catalog spans three verified link registries inside [`store_links/`](../store_links):
- [`01_AMAZON_KDP_LINKS.md`](../store_links/01_AMAZON_KDP_LINKS.md) — **10 Books Live** across **15 Country Marketplaces** + Author Central ID `B0BTBLH2SN` (`amazon.com`, `amazon.in`, `amazon.co.uk`, etc.)
- [`02_GOOGLE_PLAY_LINKS.md`](../store_links/02_GOOGLE_PLAY_LINKS.md) — **10 Books Live** (eBook IDs + Audiobook IDs)
- [`03_ELEVENREADER_LINKS.md`](../store_links/03_ELEVENREADER_LINKS.md) — **17 Books Live** + Author Profile `i0rp0wAezs9Jt1lGd2un` (**9 Books Free to Listen:** Books 05, 06, 07, 08, 09, 14, 15, 16, 17!)
- *(Remaining Staged Books 11–17 KDP/Google Play + Books 18–22 across all 3 portals will plug straight into the same clean routing table once live.)*

### How to Route Different Traffic Sources (Exact Destination Rules)

| Traffic Source | Best Destination Link | Why? |
|---|---|---|
| **Instagram Reels / TikTok Bio Link** | `YourSite.com/free-reset` OR `YourSite.com/quiz` | IG/TT traffic is cold & mobile. Capturing their email + routing to their exact Pillar converts 5x better long-term than dumping them on a 22-book Amazon author page! |
| **ManyChat DM Keywords (`GRIEF`, `STOMACH`, `QUIZ`)** | Direct landing link to `/books/[slug]#audio-preview` OR `/quiz` | They asked for a specific topic; let them hear 3 minutes of audio + see Bundle + Retailer buttons in one place. |
| **YouTube Long-Form Audio Samplers & Vlogs** | Link #1: `YourSite.com/bundles/[pillar]` (High Margin!) · Link #2: Direct **ElevenReader / Amazon** link | Listeners watching 10+ minutes already trust you deeply — give them both your owned Bundle AND their preferred app! |
| **Google SEO Blogs & `/protocols/*`** | In-article CTA → `/books/[slug]` or `/bundles/[pillar]` | Keep organic Google readers inside your store ecosystem first, then offer Amazon/Google/ElevenReader buttons on the book page. |
| **"Free Audiobook" Social Hook** | Direct ElevenReader link for the **9 Free Titles** (`05, 06, 07, 08, 09, 14, 15, 16, 17`) | Frictionless "Free Audiobook" hook brings listeners into your author voice immediately -> builds reviews + sells Books 01–04, 11–13, 18–22! |
| **Amazon KDP Ads** | Stay inside Amazon (`amazon.com/dp/[ASIN]`) | Required by Amazon Ads; high-intent buyers purchase directly. |

---

## 2. Smart Geo-Routing & Clean Short-Link Structure (`/go/*`)

Never hardcode raw long `https://play.google.com/store/books/details/...` URLs directly into 50 Reels captions or PDFs! If an ASIN updates or you launch a Bundle promotion later, dead links hurt conversions.

Set up clean **branded short redirects** inside your website (`/go/*`):
- `/go/grief-amazon` → Geo-routes automatically (`IN` users → `amazon.in/dp/...`, `UK` users → `amazon.co.uk/dp/...`, others → `amazon.com/dp/...`!)
- `/go/grief-eleven` → Redirects straight to `elevenreader.io/...`
- `/go/grief-google` → Redirects straight to `play.google.com/...`
- `/go/author-amazon` → Redirects to Author Central `B0BTBLH2SN` geo-matched (`amazon.in` / `amazon.com` / `amazon.co.uk`)
- `/go/author-eleven` → `https://elevenreader.io/authors/tarun-mankar-audiobooks/i0rp0wAezs9Jt1lGd2un`

---

## 3. Clean UTM Naming Standard (Know Which Reel / Blog Makes Money!)

Tag every outbound social, email, and ad link pointing into `YourSite.com` using this strict lowercase pattern:

`https://yourdomain.com/[page]?utm_source=[platform]&utm_medium=[type]&utm_campaign=[pillar_or_book]&utm_content=[hook]`

### Practical Examples
- **IG Reel on Book 21:** `?utm_source=instagram&utm_medium=reel&utm_campaign=book21_stomach&utm_content=lab_tests_normal`
- **YouTube Vlog on Book 10:** `?utm_source=youtube&utm_medium=vlog&utm_campaign=book10_rest_guilt&utm_content=sunday_reset`
- **Pinterest Protocol Pin:** `?utm_source=pinterest&utm_medium=pin&utm_campaign=book22_grief&utm_content=sternum_anchor_card`
- **Email Day 4 Pitch:** `?utm_source=email&utm_medium=automation&utm_campaign=pillar2_bundle&utm_content=day4_offer`
- **Meta Ad Creative #1:** `?utm_source=meta&utm_medium=paid_social&utm_campaign=quiz_anxiety&utm_content=3am_pulse_reel`

> **Why This Matters:** After 30 days, Google Analytics / Plausible will show you cleanly: *"80% of my bundle sales came from YouTube Chapter 1 Audio Samplers + Book 21 Reels"* — so you double down on what actually pays rather than guessing!

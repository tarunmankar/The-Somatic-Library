# 📱 FACEBOOK & INSTAGRAM (META) ADS — COMPLETE SETUP GUIDE
**Brand:** The Somatic Library (`https://www.somatic-library.com`)  
**FB Page:** `https://www.facebook.com/the.somatic.library/` · **IG:** `@the.somatic.library`  
**Tracking Already Live on Site:** `GTM-5V9GMSVX` + `/analytics/track.js` + `/privacy`, `/terms`, `/contact`

---

## 1. Ad Chalane Se Pehle Pre-Flight Check (100% Ready Already)
Meta Ads Manager reject nahi kare iske liye website par ye sab pehle se ready hai:
- ✅ **Trust Pages Live:** `/privacy`, `/terms`, `/contact`, `/about` (footer me har page par)
- ✅ **Medical Disclaimer:** Har page & book par educational notice laga hai
- ✅ **India + Global Auto-Pricing:** India users ko `₹480` (`amazon.in`), Global users ko `$4.99` (`amazon.com`)
- ✅ **GTM Container Ready (`GTM-5V9GMSVX`):** Meta Pixel add karne ke liye website code dubara edit karne ki zaroorat nahi!

---

## 2. Meta Pixel Kaise Lagaye (2 Minute Ka Kaam — No Code Edit)
1. **Meta Events Manager** kholein → **Connect Data Sources → Web → Meta Pixel** → Apna **Pixel ID** copy karein (e.g. `123456789012345`).
2. **Google Tag Manager (`https://tagmanager.google.com`)** me container **`GTM-5V9GMSVX`** kholein:
   - **Tag 1 (Base Pixel):** Template search `"Facebook Pixel"` → Pixel ID paste karein → Trigger: **All Pages**.
   - **Tag 2 (Quiz Conversion `Lead`):** Custom Event trigger = **`quiz_completed`** → FB Event: `Lead`.
   - **Tag 3 (Store Click `InitiateCheckout`):** Custom Event trigger = **`outbound_store_click`** → FB Event: `InitiateCheckout`.
3. Top-right **Submit → Publish** par click karein. Chrome ke **Meta Pixel Helper** extension se verify kar lein!

---

## 3. Meta Health/Wellness Policy Rules (Account Ban Se Bachne Ke Liye STRICT)
Meta **"Personal Attributes"** (seedha user par ungli uthana) aur **medical cure claims** par ad reject ya account disable karta hai:

| ❌ YE MAT LIKHO (Ban Risk) | ✅ YE LIKHO (100% Approved Framing) |
|---|---|
| *"Are YOU suffering from depression or PTSD?"* | *"Why chest tightness and racing thoughts trigger after an unanswered text."* |
| *"Do YOU feel worthless or have childhood trauma?"* | *"When a tiny mistake feels like a survival collapse — here is the 60-second body reset."* |
| *"Cure your anxiety & insomnia permanently!"* | *"Practical body-first tools and 60-second vagus nerve resets for calmer nights."* |

*(Section 2 file `02-ALL-17-BOOKS-15SEC-AI-VIDEO-AD-PROMPTS.md` me sabhi 17 ads pehle se 100% Meta-policy safe likhe gaye hain!)*

---

## 4. Exact Meta Ads Manager Campaign Setup (Step-by-Step)

### Option A: Best For All-Book Discovery (Cold Reels/Video Viewers)
- **Destination URL:** `https://www.somatic-library.com/quiz?utm_source=meta&utm_medium=paid_social&utm_campaign=book_quiz`
- **Kyun kaam karta hai:** Cold user ko 1 book pasand nahi aayi to 3 taps me apni exact matching book pakad leta hai.

### Option B: Best For One Hero Book (Single Book Push)
- **Destination URL:** `https://www.somatic-library.com/books/{slug}?utm_source=meta&utm_medium=paid_social&utm_campaign={slug}`
- **Best Starter Books (Test First):**
  1. `stop-spiraling` (Book 01 — Anxious Attachment / Text Panic — widest viral hook)
  2. `the-midnight-nervous-system` (Book 11 — 3 AM Waking Heartbeat)
  3. `the-braced-body` (Book 15 — Tight Jaw & Shoulders)
  4. `the-inability-to-rest` (Book 10 — Rest Guilt)

### Exact Campaign Settings (Button-by-Button)
1. **+ Create Campaign → Buying Type:** `Auction`
2. **Campaign Objective:**
   - Shuru me **Traffic** *(Optimization Goal: Maximize Landing Page Views — NOT Link Clicks!)*, ya jab Pixel par 50+ `InitiateCheckout` (`outbound_store_click`) events jama ho jayein tab **Sales / Engagement (Website Conversions)**.
3. **Ad Set Settings:**
   - **Conversion Location:** `Website`
   - **Budget:**
     - India Testing: **`₹250 – ₹400 / day`** per Ad Set
     - Global Tier-1 Testing (US/UK/CA/AU): **`$5 – $10 / day`**
   - **Audience Targeting (2 Ad Sets Test Karein):**
     - **Ad Set 1 (Advantage+ Broad — Recommended):** Age `22–50`, Gender `All`, Language `English (All)` — Location: **India (Top Tier-1/2 Cities)** YA **US / UK / Canada / Australia**. *(Video ke pehle 3 seconds ka hook khud right audience filter kar leta hai!)*
     - **Ad Set 2 (Safe Interests Stack):** Same Age/Location + Detailed Targeting: `Psychology`, `Mindfulness`, `Self-help`, `Emotional intelligence`, `Audiobooks`, `Personal development`.
   - **Placements (IMPORTANT):** **Manual Placements** chunein aur sirf in 3 ko ON rakhein:
     - ✅ **Instagram Reels**
     - ✅ **Facebook Reels**
     - ✅ **Facebook Feed / Instagram Feed** *(Baaki Audience Network / Right Column OFF kar dein — saste junk clicks bachte hain.)*
4. **Ad Creative Setup:**
   - **Identity:** Facebook Page `The Somatic Library` + Instagram `@the.somatic.library`
   - **Format:** `Single image or video` → **Upload your 15-sec 9:16 AI video** (`1080×1920`, MP4, clear subtitles + calm baritone voiceover)
   - **Call to Action Button:** `Learn More` (ya `Shop Now` direct book page ke liye)
   - **Primary Text & Headline:** File `02-ALL-17-BOOKS-15SEC-AI-VIDEO-AD-PROMPTS.md` se exact copy karein.

---

## 5. 72-Hour Ad Testing & Scaling Rules (Loss Se Bachein)
1. **Pehle 3 Days (72 Hours) Ad Edit Mat Karo:** Meta algorithm ko learning phase me rehne do.
2. **Kaunse Metrics Check Karne Hain (GA4 + Ads Manager):**
   - **Hook Rate (3-Sec Video Plays ÷ Impressions):** `> 25%` achha hai (`< 20%` ho to video ke pehle 3 sec ka text hook badlo).
   - **Cost Per Landing Page View (LPV):** India `< ₹8–₹15` / US `< $0.60`.
   - **GA4 Store Click Rate (`outbound_store_click ÷ views`):** `> 15–25%` achha conversion intent hai.
3. **Kill Rule:** Agar `3×` daily budget spend hone ke baad bhi zero Amazon/ElevenReader store clicks aayein → us book creative ko pause karke doosri book (`02-ALL-17-BOOKS-15SEC-AI-VIDEO-AD-PROMPTS.md`) test karo.
4. **Scale Rule:** Jo book creative lowest CPC + highest `outbound_store_click` de, uska budget **har 3 din me sirf 20–25%** badhao.

---

## 6. Special Ad-Only Non-Indexed Landing Page Kaise Banwayein
Agar aap kisi 1 book ke ad ke liye bilkul clean alag page chaho (jo Google Search me index na ho):
- [🔴_WEEKLY_AUDIT_AND_PROMPTS.txt](../../%F0%9F%94%B4_WEEKLY_AUDIT_AND_PROMPTS.txt) ke **Section 5** wala prompt bhej dein — `/lp/{book-slug}` page `noindex` + `X-Robots-Tag: noindex` ke saath ban jayega.

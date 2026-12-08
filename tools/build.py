# -*- coding: utf-8 -*-
"""
tools/build.py  —  JSON-driven page generator (dev-time only, NOT deployed).

Sources of truth (plain JSON, no DB):
  books_data.json      -> book list, links, ratings (also inlined in app.js as INLINE_DATA)
  books_content.json   -> page-only copy per slug (protocols, FAQs, related links, SEO keywords)
  tools/templates/book.html -> shared page shell (CSS, nav, footer, scripts)

Output: static books/<slug>.html (same URLs as before) + sitemap.xml.

Usage:
  python tools/build.py            # regenerate all live book pages + sitemap.xml
  python tools/build.py --check    # dry run: report differences vs current files, write nothing
"""
import difflib, glob, html as H, json, os, re, sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
TOOLS = os.path.join(ROOT, "tools")
os.chdir(PUBLIC)
SITE = "https://www.somatic-library.com"

def esc(s):
    return H.escape(s, quote=False)

def strip_ref(u):
    return u.split("/ref=")[0]

def render_meta_titles(b, c):
    t = esc(b["title"])
    return (
        f'  <title>{t} by Tarun Mankar — Buy on Amazon Kindle &amp; Paperback | The Somatic Library</title>\n'
        f'  <meta name="title" content="{t} by Tarun Mankar — Buy on Amazon Kindle &amp; Paperback" />\n'
        f'  <meta name="description" content="{esc(b["hook"])} {esc(b["subtitle"])}. Discover body-first somatic protocols by Tarun Mankar. Available on Amazon Kindle, Prime Paperback &amp; Audiobook." />\n'
        f'  <meta name="keywords" content="{c["seo_keywords"]}" />'
    )

def render_canonical(b, c):
    u = f'{SITE}/books/{b["slug"]}'
    return (
        f'  <link rel="canonical" href="{u}" />\n'
        f'  <link rel="alternate" hreflang="en-us" href="{u}" />\n'
        f'  <link rel="alternate" hreflang="x-default" href="{u}" />'
    )

def render_og(b, c):
    t, s = esc(b["title"]), esc(b["subtitle"])
    return (
        f'  <meta property="og:url" content="{SITE}/books/{b["slug"]}" />\n'
        f'  <meta property="og:title" content="{t} — Tarun Mankar" />\n'
        f'  <meta property="og:description" content="{s}. Instant 1-Click Amazon Kindle Delivery &amp; Prime Paperback." />\n'
        f'  <meta property="og:image" content="{SITE}/{b["cover"]}" />'
    )

def render_twitter(b, c):
    t, s = esc(b["title"]), esc(b["subtitle"])
    return (
        f'  <meta name="twitter:url" content="{SITE}/books/{b["slug"]}" />\n'
        f'  <meta name="twitter:title" content="{t} — Tarun Mankar" />\n'
        f'  <meta name="twitter:description" content="{s}. Read instantly on Kindle or order Prime Paperback." />\n'
        f'  <meta name="twitter:image" content="{SITE}/{b["cover"]}" />'
    )

def render_schema(b, c):
    url = f'{SITE}/books/{b["slug"]}'
    faq = [{
        "@type": "Question",
        "name": H.unescape(f["q"]),
        "acceptedAnswer": {"@type": "Answer", "text": H.unescape(f["a"])},
    } for f in c["faqs"]]
    data = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "Book",
                "@id": url + "#book",
                "name": b["title"],
                "alternateName": b["subtitle"],
                "author": {
                    "@type": "Person",
                    "name": "Tarun Mankar",
                    "url": SITE + "/#author",
                    "sameAs": [
                        "https://www.amazon.com/stores/Tarun-Mankar/author/B0BTBLH2SN",
                        "https://play.google.com/store/search?q=Tarun+Mankar&c=books",
                        "https://elevenreader.io/authors/tarun-mankar-audiobooks/i0rp0wAezs9Jt1lGd2un",
                        "https://instagram.com/the.somatic.library",
                        "https://www.facebook.com/the.somatic.library/",
                    ],
                },
                "publisher": {"@type": "Organization", "name": "The Somatic Library"},
                "inLanguage": "en-US",
                "genre": b["category_label"],
                "description": b["description"],
                "image": f'{SITE}/{b["cover"]}',
                "url": url,
                "aggregateRating": {
                    "@type": "AggregateRating",
                    "ratingValue": str(b["rating"]),
                    "bestRating": "5",
                    "worstRating": "1",
                    "ratingCount": str(b["reviews_count"]),
                },
                "offers": [
                    {"@type": "Offer", "price": "4.99", "priceCurrency": "USD",
                     "availability": "https://schema.org/InStock",
                     "url": strip_ref(b["links"]["amazon_ebook"]),
                     "seller": {"@type": "Organization", "name": "Amazon Kindle"}},
                    {"@type": "Offer", "price": "11.99", "priceCurrency": "USD",
                     "availability": "https://schema.org/InStock",
                     "url": strip_ref(b["links"]["amazon_paperback"]),
                     "seller": {"@type": "Organization", "name": "Amazon Paperback"}},
                ],
            },
            {
                "@type": "BreadcrumbList",
                "itemListElement": [
                    {"@type": "ListItem", "position": 1, "name": "The Somatic Library", "item": SITE + "/"},
                    {"@type": "ListItem", "position": 2, "name": "Books", "item": SITE + "/#books"},
                    {"@type": "ListItem", "position": 3, "name": b["title"], "item": url},
                ],
            },
            {"@type": "FAQPage", "mainEntity": faq},
        ],
    }
    body = json.dumps(data, indent=2, ensure_ascii=False)
    return '  <script type="application/ld+json">\n' + body + '\n  </script>'

def render_cover(b, c):
    cov = b.get("cover_3d") or b["cover"]
    return (
        f'        <img src="../{cov}" alt="{esc(b["title"])} 3D Book Cover — Tarun Mankar" class="book-cover-3d" loading="eager" />\n'
        f'        <div class="modal-format-badges book-page-badges">\n'
        f'          <span class="pill-kindle">Kindle · $4.99</span>\n'
        f'          <span class="pill-google">Google Play · $4.99</span>\n'
        f'          <span class="pill-audio">ElevenReader Audio</span>\n'
        f'          <span class="pill-paperback">Paperback · $11.99</span>\n'
        f'        </div>\n'
        f'        <div class="single-rating-bar">\n'
        f'          <span class="star-gold">★★★★★</span>\n'
        f'          <span><strong>Reader Favorite</strong> · Official Edition</span>\n'
        f'        </div>'
    )

def render_hero(b, c):
    return (
        f'        <div class="book-meta-top">\n'
        f'          <span class="book-cat-badge">{esc(b["category_label"])}</span>\n'
        f'          <button type="button" class="modal-share-btn" id="book-share-btn" onclick="copyBookPageLink()" title="Copy shareable link for this book">\n'
        f'            <span class="share-icon">🔗</span> <span id="share-btn-text">Share Link</span>\n'
        f'          </button>\n'
        f'        </div>\n'
        f'        <h1 class="single-book-title">{esc(b["title"])}</h1>\n'
        f'        <p class="single-book-sub">{esc(b["subtitle"])}</p>\n'
        f'\n'
        f'        <div class="single-book-hook">\n'
        f'          "{esc(b["hook"])}"\n'
        f'        </div>\n'
        f'\n'
        f'        <p class="single-desc">\n'
        f'          {esc(b["description"])}\n'
        f'        </p>'
    )

def render_cta(b, c):
    L = b["links"]
    return (
        f'        <div class="luxury-buy-box" id="book-buy-grid">\n'
        f'          <a href="{strip_ref(L["amazon_ebook"])}" target="_blank" rel="noopener" class="lbb-primary" id="buy-kindle">\n'
        f'            <div class="lbb-primary-left">\n'
        f'              <span class="lbb-primary-kicker">★ MOST POPULAR · INSTANT ACCESS</span>\n'
        f'              <span class="lbb-primary-title">Buy on Amazon Kindle</span>\n'
        f'            </div>\n'
        f'            <span class="lbb-primary-price">$4.99 ↗</span>\n'
        f'          </a>\n'
        f'\n'
        f'          <div class="lbb-alt-label">Other Formats &amp; Stores</div>\n'
        f'          <div class="lbb-alt-list">\n'
        f'            <a href="{strip_ref(L["amazon_paperback"])}" target="_blank" rel="noopener" class="lbb-row" id="buy-paperback">\n'
        f'              <span class="lbb-row-icon">📦</span>\n'
        f'              <span class="lbb-row-info">\n'
        f'                <strong>Amazon Paperback</strong>\n'
        f'                <small>Physical book · Prime delivery</small>\n'
        f'              </span>\n'
        f'              <span class="lbb-row-action">$11.99 ↗</span>\n'
        f'            </a>\n'
        f'            <a href="{L["elevenreader"]}" target="_blank" rel="noopener" class="lbb-row" id="buy-elevenreader">\n'
        f'              <span class="lbb-row-icon">🎧</span>\n'
        f'              <span class="lbb-row-info">\n'
        f'                <strong>ElevenReader Audiobook</strong>\n'
        f'                <small>Studio somatic voice narration</small>\n'
        f'              </span>\n'
        f'              <span class="lbb-row-action">Listen ↗</span>\n'
        f'            </a>\n'
        f'            <a href="{L["google_ebook"]}" target="_blank" rel="noopener" class="lbb-row" id="buy-google-ebook">\n'
        f'              <span class="lbb-row-icon">📱</span>\n'
        f'              <span class="lbb-row-info">\n'
        f'                <strong>Google Play Books</strong>\n'
        f'                <small>eBook · Free preview</small>\n'
        f'              </span>\n'
        f'              <span class="lbb-row-action">$4.99 ↗</span>\n'
        f'            </a>\n'
        f'            <a href="{L["google_audio"]}" target="_blank" rel="noopener" class="lbb-row" id="buy-google-audio">\n'
        f'              <span class="lbb-row-icon">🎙️</span>\n'
        f'              <span class="lbb-row-info">\n'
        f'                <strong>Google Play Audiobook</strong>\n'
        f'                <small>Offline headphone listening</small>\n'
        f'              </span>\n'
        f'              <span class="lbb-row-action">Listen ↗</span>\n'
        f'            </a>\n'
        f'          </div>\n'
        f'        </div>'
    )

def render_protocols(b, c):
    lis = [f'<li><span class="bullet-gold">✦</span> <strong>{p}</strong></li>' for p in c["protocols"]]
    items = lis[0] + "".join("\n              " + x for x in lis[1:])
    return (
        f'    <!-- Somatic Protocols & Deep Breakdown -->\n'
        f'    <section class="details-section">\n'
        f'      <h2>🧠 Core Transformation &amp; Somatic Protocols</h2>\n'
        f'      <p style="color: var(--text-primary); margin-bottom: 20px; line-height: 1.6; font-size: 1.05rem;">\n'
        f'        {c["protocols_intro"]}\n'
        f'      </p>\n'
        f'      \n'
        f'      <h3 style="color: var(--text-bright); font-size: 1.25rem; margin-bottom: 14px;">Key Protocols Included in This Guide:</h3>\n'
        f'      <ul class="protocols-list">\n'
        f'        {items}\n'
        f'      </ul>\n'
        f'    </section>'
    )

def render_faq(b, c):
    items = "\n".join(
        f'      <div class="faq-item">\n'
        f'        <h3 class="faq-q">{f["q"]}</h3>\n'
        f'        <p class="faq-a">{f["a"]}</p>\n'
        f'      </div>' for f in c["faqs"])
    return (
        f'    <!-- Frequently Asked Questions -->\n'
        f'    <section class="details-section">\n'
        f'      <h2>❓ Frequently Asked Questions</h2>\n'
        f'      \n'
        f'{items}\n'
        f'    </section>'
    )

def render_related(b, c):
    cards = "\n".join(
        f'        <a href="{r["href"]}" class="related-mesh-card">\n'
        f'          <span class="related-mesh-tag">{r["tag"]}</span>\n'
        f'          <span class="related-mesh-title">{r["title"]} →</span>\n'
        f'        </a>' for r in c["related"])
    return (
        f'    <!-- Related Articles & Books (Internal Linking) -->\n'
        f'    <section class="details-section">\n'
        f'      <h2>🔗 Related Somatic Guides &amp; Books</h2>\n'
        f'      <div class="related-mesh-grid">\n'
        f'{cards}\n'
        f'      </div>\n'
        f'    </section>'
    )

SLOTS = {
    "{{META_TITLES}}": render_meta_titles, "{{CANONICAL}}": render_canonical,
    "{{OG}}": render_og, "{{TWITTER}}": render_twitter, "{{SCHEMA}}": render_schema,
    "{{COVER}}": render_cover, "{{HERO_TEXT}}": render_hero, "{{CTA}}": render_cta,
    "{{PROTOCOLS}}": render_protocols, "{{FAQ}}": render_faq, "{{RELATED}}": render_related,
}

def render_page(tpl, b, c, book_count):
    out = tpl.replace("{{BOOK_COUNT}}", str(book_count))
    for tok, fn in SLOTS.items():
        out = out.replace(tok, fn(b, c))
    return out


def sync_inline_data_and_counts(bd):
    """Auto-sync stats, app.js INLINE_DATA, and all hardcoded HTML counts from books_data.json."""
    books = bd["books"]
    n_books = len(books)
    n_audio = sum(1 for b in books if b.get("links", {}).get("google_audio") or b.get("links", {}).get("elevenreader"))
    cats = {}
    for b in books:
        cats[b["category"]] = cats.get(b["category"], 0) + 1

    # 1. Sync books_data.json author.stats
    stats = bd.setdefault("author", {}).setdefault("stats", {})
    desired_books, desired_audio = f"{n_books} Books", f"{n_audio} Audiobooks"
    if stats.get("books") != desired_books or stats.get("audiobooks") != desired_audio:
        stats["books"] = desired_books
        stats["audiobooks"] = desired_audio
        open("books_data.json", "w", encoding="utf-8", newline="\n").write(
            json.dumps(bd, indent=2, ensure_ascii=False) + "\n"
        )
        print(f"synced books_data.json stats -> {n_books} Books, {n_audio} Audiobooks")

    # 2. Sync app.js INLINE_DATA
    app_js = open("app.js", encoding="utf-8").read()
    marker = "const INLINE_DATA = "
    idx = app_js.find(marker)
    if idx != -1:
        start = app_js.find("{", idx)
        cur_inline, end = json.JSONDecoder().raw_decode(app_js, start)
        if cur_inline != bd:
            formatted = json.dumps(bd, indent=4, ensure_ascii=False)
            app_js = app_js[:start] + formatted + app_js[end:]
            open("app.js", "w", encoding="utf-8", newline="\n").write(app_js)
            print(f"synced app.js INLINE_DATA ({n_books} books)")

    # 3. Sync static counts in index.html, about.html, articles.html, and articles/*.html
    cat_labels = {
        "all": f"All Titles ({n_books})",
        "anxiety": f"Anxiety &amp; Attachment ({cats.get('anxiety', 0)})",
        "burnout": f"Burnout &amp; Energy ({cats.get('burnout', 0)})",
        "emotional": f"Emotional Regulation ({cats.get('emotional', 0)})",
        "focus": f"Dopamine &amp; Focus ({cats.get('focus', 0)})",
        "money": f"Money &amp; Scarcity ({cats.get('money', 0)})",
    }

    idx_html = open("index.html", encoding="utf-8").read()
    idx_new = idx_html
    idx_new = re.sub(r'Browse All \d+ Titles', f'Browse All {n_books} Titles', idx_new)
    idx_new = re.sub(r'(<span class="stat-num" id="stat-books">)\d+(</span>)', rf'\g<1>{n_books}\2', idx_new)
    idx_new = re.sub(r'(<span class="stat-num" id="stat-audio">)\d+(</span>)', rf'\g<1>{n_audio}\2', idx_new)
    for k, label in cat_labels.items():
        idx_new = re.sub(rf'(id="filter-{k}"[^>]*>)[^<]*(</button>)', rf'\g<1>{label}\2', idx_new)
    idx_new = re.sub(r'(>Catalog\s*\()\d+(\)<)', rf'\g<1>{n_books}\2', idx_new)
    if idx_new != idx_html:
        open("index.html", "w", encoding="utf-8", newline="\n").write(idx_new)
        print("synced index.html counts")

    about_html = open("about.html", encoding="utf-8").read()
    about_new = re.sub(r'Explore All \d+ Books in Library', f'Explore All {n_books} Books in Library', about_html)
    about_new = re.sub(r'(>Catalog\s*\()\d+(\)<)', rf'\g<1>{n_books}\2', about_new)
    if about_new != about_html:
        open("about.html", "w", encoding="utf-8", newline="\n").write(about_new)
        print("synced about.html counts")

    art_hub = open("articles.html", encoding="utf-8").read()
    art_new = re.sub(r'Explore all \d+ published body-first books', f'Explore all {n_books} published body-first books', art_hub)
    art_new = re.sub(r'(>Catalog\s*\()\d+(\)<)', rf'\g<1>{n_books}\2', art_new)
    if art_new != art_hub:
        open("articles.html", "w", encoding="utf-8", newline="\n").write(art_new)
        print("synced articles.html counts")

    for extra_page in ["quiz.html", "contact.html", "privacy.html", "terms.html"] + sorted(glob.glob("articles/*.html")):
        if not os.path.exists(extra_page):
            continue
        t = open(extra_page, encoding="utf-8").read()
        t_new = re.sub(r'(>Catalog\s*\()\d+(\)<)', rf'\g<1>{n_books}\2', t)
        if t_new != t:
            open(extra_page, "w", encoding="utf-8", newline="\n").write(t_new)
            print(f"synced {extra_page} nav count")

def norm(s):
    return [ln.rstrip() for ln in s.replace("\r\n", "\n").split("\n") if ln.strip()]

def build_sitemap(books):
    urls = [(f"{SITE}/", "weekly", "1.0", "index.html"),
            (f"{SITE}/quiz", "monthly", "0.9", "quiz.html"),
            (f"{SITE}/articles", "weekly", "0.9", "articles.html"),
            (f"{SITE}/about", "monthly", "0.8", "about.html"),
            (f"{SITE}/contact", "yearly", "0.5", "contact.html"),
            (f"{SITE}/privacy", "yearly", "0.4", "privacy.html"),
            (f"{SITE}/terms", "yearly", "0.4", "terms.html")]
    for p in sorted(glob.glob("articles/*.html")):
        urls.append((f"{SITE}/articles/{os.path.basename(p)[:-5]}", "monthly", "0.85", p))
    for b in books:
        urls.append((f'{SITE}/books/{b["slug"]}', "monthly", "0.85", f'books/{b["slug"]}.html'))
    lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, freq, prio, f in urls:
        last = date.fromtimestamp(os.path.getmtime(f)).isoformat()
        lines.append(f"  <url>\n    <loc>{loc}</loc>\n    <lastmod>{last}</lastmod>\n    <changefreq>{freq}</changefreq>\n    <priority>{prio}</priority>\n  </url>")
    lines.append("</urlset>\n")
    return "\n".join(lines), [u[0] for u in urls]

def main():
    check = "--check" in sys.argv
    run_qa_flag = "--no-qa" not in sys.argv
    bd = json.load(open("books_data.json", encoding="utf-8"))
    books = bd["books"]
    n_books = len(books)
    if not check:
        sync_inline_data_and_counts(bd)
    content = json.load(open(os.path.join(TOOLS, "books_content.json"), encoding="utf-8"))
    tpl = open(os.path.join(TOOLS, "templates", "book.html"), encoding="utf-8").read()
    problems = 0
    for b in books:
        slug = b["slug"]
        if slug not in content:
            print(f"!! books_content.json has no entry for '{slug}' — add protocols/faqs/related/seo_keywords"); problems += 1; continue
        page = render_page(tpl, b, content[slug], n_books)
        path = f"books/{slug}.html"
        if check:
            cur = open(path, encoding="utf-8").read()
            a, c2 = norm(cur), norm(page)
            if a != c2:
                d = [l for l in difflib.unified_diff(a, c2, "current", "generated", lineterm="", n=0) if not l.startswith(("---", "+++", "@@"))]
                print(f"DIFF {slug}: {len(d)} differing lines"); problems += 1
                for l in d[:8]: print("   ", l[:170])
            else:
                print(f"OK   {slug}")
        else:
            open(path, "w", encoding="utf-8", newline="\n").write(page)
            print(f"wrote {path}")
    sm, urls = build_sitemap(books)
    if check:
        cur_urls = re.findall(r"<loc>([^<]+)</loc>", open("sitemap.xml", encoding="utf-8").read())
        extra, missing = sorted(set(urls) - set(cur_urls)), sorted(set(cur_urls) - set(urls))
        print("sitemap: urls match current" if not extra and not missing else f"sitemap diff +{extra} -{missing}")
        if problems or extra or missing:
            sys.exit(1)
        print("CHECK RESULT: all pages identical")
    else:
        open("sitemap.xml", "w", encoding="utf-8", newline="\n").write(sm)
        print(f"wrote sitemap.xml ({len(urls)} urls)")
    if run_qa_flag:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import qa
        rc = qa.run_qa()
        if rc != 0:
            sys.exit(rc)

if __name__ == "__main__":
    main()

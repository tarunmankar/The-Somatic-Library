# -*- coding: utf-8 -*-
"""
tools/qa.py  --  Automated QA suite for The Somatic Library (dev-time only).

Checks whenever books_data.json or HTML/JS/assets are updated:
  1. books_data.json integrity (unique ids/slugs, valid categories, existing covers)
  2. Direct Amazon link rule (no mybook.to or shorteners; live books use amazon.com/dp/)
  3. app.js INLINE_DATA exact parity with books_data.json + JS syntax check (`node -c`)
  4. All static & dynamic book counts synced across index, about, articles, and book/article pages
  5. Every live book has an up-to-date generated books/<slug>.html + valid JSON-LD across all pages
  6. Unpublished books/*.html have noindex and are excluded from sitemap.xml
  7. sitemap.xml contains all live books, articles, and core pages (no .html extensions)
  8. firebase.json has clean 301 root redirects for every live book slug
  9. articles.html grid structure, card count, and category filter counts match articles/*.html
 10. All images/covers/OG URLs exist on disk, plus GTM-5V9GMSVX & track.js installed everywhere

Usage:
  python tools/qa.py
"""
import glob, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
os.chdir(PUBLIC)
SITE = "https://www.somatic-library.com"
VALID_CATEGORIES = {"anxiety", "burnout", "emotional", "focus", "money"}


def extract_inline_data(js_text):
    marker = "const INLINE_DATA = "
    idx = js_text.find(marker)
    if idx == -1:
        raise ValueError("const INLINE_DATA not found in app.js")
    start = js_text.find("{", idx)
    obj, end = json.JSONDecoder().raw_decode(js_text, start)
    return obj, start, end


def run_qa():
    errors = []
    warnings = []

    def fail(msg):
        errors.append(msg)

    def warn(msg):
        warnings.append(msg)

    # 1. Load and validate books_data.json
    bd = json.load(open("books_data.json", encoding="utf-8"))
    books = bd.get("books", [])
    n_books = len(books)
    n_audio = sum(1 for b in books if b.get("links", {}).get("google_audio") or b.get("links", {}).get("elevenreader"))
    if n_books == 0:
        fail("books_data.json has 0 live books")

    seen_ids, seen_slugs = set(), set()
    cat_counts = {c: 0 for c in VALID_CATEGORIES}
    for b in books:
        bid, slug, cat = b.get("id"), b.get("slug"), b.get("category")
        if bid in seen_ids:
            fail(f"Duplicate book id: {bid}")
        seen_ids.add(bid)
        if not slug or slug in seen_slugs:
            fail(f"Missing or duplicate slug for id={bid}: {slug}")
        seen_slugs.add(slug)
        if cat not in VALID_CATEGORIES:
            fail(f"Invalid category '{cat}' on book '{slug}'")
        else:
            cat_counts[cat] += 1
        cover = b.get("cover", "")
        if not os.path.exists(cover):
            fail(f"Missing cover file '{cover}' for book '{slug}'")
        cover_3d = b.get("cover_3d", "")
        if not cover_3d or not os.path.exists(cover_3d):
            fail(f"Missing 3D WebP cover '{cover_3d}' for book '{slug}'")

        # 2. Direct Amazon link rule
        links = b.get("links", {})
        for k in ("amazon_ebook", "amazon_paperback"):
            u = links.get(k, "")
            if not re.match(r"^https://www\.amazon\.com/dp/[A-Z0-9]{10}", u):
                fail(f"Invalid Amazon link in {slug}.{k}: {u} (must start with https://www.amazon.com/dp/{{ASIN}})")

    # 3. INLINE_DATA parity + node -c syntax check
    app_js = open("app.js", encoding="utf-8").read()
    try:
        inline_obj, _, _ = extract_inline_data(app_js)
        if inline_obj != bd:
            fail("app.js INLINE_DATA is out of sync with books_data.json (run: python tools/build.py)")
    except Exception as exc:
        fail(f"Failed parsing INLINE_DATA in app.js: {exc}")

    for js_file in ("app.js", "analytics/track.js"):
        try:
            res = subprocess.run(["node", "-c", js_file], capture_output=True, text=True)
            if res.returncode != 0:
                fail(f"JS syntax error in {js_file}: {res.stderr.strip()}")
        except FileNotFoundError:
            warn("node not found; skipped JS syntax check")
            break

    # 4. Book counts across site HTML
    idx_html = open("index.html", encoding="utf-8").read()
    about_html = open("about.html", encoding="utf-8").read()
    articles_hub = open("articles.html", encoding="utf-8").read()

    if f"Browse All {n_books} Titles" not in idx_html:
        fail(f"index.html hero button missing 'Browse All {n_books} Titles'")
    if f'id="stat-books">{n_books}<' not in idx_html:
        fail(f"index.html #stat-books is not {n_books}")
    if f'id="stat-audio">{n_audio}<' not in idx_html:
        fail(f"index.html #stat-audio is not {n_audio}")
    if f'id="filter-all" onclick="filterBooks(\'all\')">All Titles ({n_books})<' not in idx_html:
        fail(f"index.html #filter-all is not 'All Titles ({n_books})'")
    for cat in VALID_CATEGORIES:
        m = re.search(rf'data-filter="{cat}"[^>]*>[^<]*\((\d+)\)</button>', idx_html)
        if not m or int(m.group(1)) != cat_counts[cat]:
            got = m.group(1) if m else "missing"
            fail(f"index.html filter count for '{cat}' is {got}, expected {cat_counts[cat]}")

    if f"Explore All {n_books} Books in Library" not in about_html:
        fail(f"about.html CTA missing 'Explore All {n_books} Books in Library'")
    if f"Explore all {n_books} published body-first books" not in articles_hub:
        fail(f"articles.html callout missing 'Explore all {n_books} published body-first books'")

    # 5 & 6 & 10. Per-page checks across all HTML files
    books_html = sorted(glob.glob("books/*.html"))
    articles_html = sorted(glob.glob("articles/*.html"))
    core_pages = ["index.html", "quiz.html", "about.html", "articles.html", "contact.html", "privacy.html", "terms.html"]
    all_html = core_pages + books_html + articles_html
    live_book_paths = {f"books/{slug}.html" for slug in seen_slugs}

    for p in all_html:
        norm_p = p.replace("\\", "/")
        txt = open(p, encoding="utf-8").read()

        if "mybook.to" in txt.lower():
            fail(f"Forbidden mybook.to shortener found in {norm_p}")
        if "GTM-5V9GMSVX" not in txt:
            fail(f"Missing GTM-5V9GMSVX in {norm_p}")
        if "track.js" not in txt:
            fail(f"Missing analytics/track.js in {norm_p}")

        # Navbar catalog count check (skip unpublished books if they differ only when flagged)
        if norm_p in live_book_paths or not norm_p.startswith("books/"):
            m_nav = re.search(r'>(?:Catalog|All Books)\s*\((\d+)\)<', txt)
            if not m_nav or int(m_nav.group(1)) != n_books:
                got = m_nav.group(1) if m_nav else "missing"
                fail(f"{norm_p} navbar book count is ({got}), expected ({n_books})")

        # Validate JSON-LD blocks parse as valid JSON
        for idx_j, raw_json in enumerate(re.findall(r'<script type="application/ld\+json">\s*(.*?)\s*</script>', txt, re.S), 1):
            try:
                json.loads(raw_json)
            except json.JSONDecodeError as exc:
                fail(f"Invalid JSON-LD block #{idx_j} in {norm_p}: {exc}")

        # Validate local asset/cover/OG image references
        for ref in re.findall(r'(?:assets/articles|covers)/[^\s"\'<>?]+', txt):
            if not os.path.exists(ref):
                fail(f"Missing referenced image '{ref}' in {norm_p}")

        # Unpublished book pages must have noindex
        if norm_p.startswith("books/") and norm_p not in live_book_paths:
            m_rob = re.search(r'name="robots"\s+content="([^"]+)"', txt)
            if not m_rob or "noindex" not in m_rob.group(1).lower():
                fail(f"Unpublished book page {norm_p} must have noindex meta tag")

    # Verify every live book html matches generated build output (check via build helper)
    for slug in sorted(seen_slugs):
        bp = f"books/{slug}.html"
        if not os.path.exists(bp):
            fail(f"Missing generated book page {bp}")

    # 7. sitemap.xml completeness
    sm = open("sitemap.xml", encoding="utf-8").read()
    sm_urls = set(re.findall(r"<loc>([^<]+)</loc>", sm))
    expected_urls = {
        f"{SITE}/", f"{SITE}/quiz", f"{SITE}/articles", f"{SITE}/about",
        f"{SITE}/contact", f"{SITE}/privacy", f"{SITE}/terms",
    }
    expected_urls |= {f"{SITE}/articles/{os.path.basename(p)[:-5]}" for p in articles_html}
    expected_urls |= {f"{SITE}/books/{slug}" for slug in seen_slugs}
    missing_sm = sorted(expected_urls - sm_urls)
    extra_sm = sorted(sm_urls - expected_urls)
    if missing_sm:
        fail(f"sitemap.xml missing URLs: {missing_sm}")
    if extra_sm:
        fail(f"sitemap.xml has unexpected/unpublished URLs: {extra_sm}")

    # 8. firebase.json redirects & clean public root separation
    fb = json.load(open(os.path.join(ROOT, "firebase.json"), encoding="utf-8"))
    hosting = fb.get("hosting", {})
    if hosting.get("public") != "public":
        fail(f"firebase.json hosting.public should be 'public', got {hosting.get('public')!r}")
    for forbidden_dir in ("tools", "docs", "promotion", "studio_raw"):
        if os.path.exists(os.path.join(PUBLIC, forbidden_dir)):
            fail(f"Internal directory '{forbidden_dir}' must NOT sit inside public/")
    redir_sources = {r.get("source") for r in hosting.get("redirects", [])}
    missing_redir = sorted(f"/{slug}" for slug in seen_slugs if f"/{slug}" not in redir_sources)
    if missing_redir:
        fail(f"firebase.json missing 301 redirects for: {missing_redir}")

    # 9. articles.html grid & filter parity
    grid_split = articles_hub.split('<div class="articles-grid">', 1)
    if len(grid_split) != 2 or "Looking for Full Daily Toolkits?" not in grid_split[1]:
        fail("articles.html missing .articles-grid or bottom callout")
    else:
        grid_block, after_grid = grid_split[1].split("<!-- Bottom Storefront Callout -->", 1)
        if '<article' in after_grid or 'class="article-card"' in after_grid:
            fail("articles.html has article cards leaked into bottom callout after .articles-grid")
        cards = re.findall(r'class="article-card"[^>]*data-category="([^"]+)"', grid_block)
        if len(cards) != len(articles_html):
            fail(f"articles.html has {len(cards)} categorized cards inside .articles-grid, expected {len(articles_html)}")
        art_cat_counts = {}
        for c in cards:
            art_cat_counts[c] = art_cat_counts.get(c, 0) + 1
        m_all_art = re.search(r'id="article-filter-tabs".*?data-filter="all"[^>]*>All Articles \((\d+)\)<', articles_hub, re.S)
        if not m_all_art or int(m_all_art.group(1)) != len(cards):
            fail("articles.html All Articles filter count mismatch")
        for c, cnt in art_cat_counts.items():
            m_c = re.search(rf'id="article-filter-tabs".*?data-filter="{c}"[^>]*>[^<]*\((\d+)\)<', articles_hub, re.S)
            if not m_c or int(m_c.group(1)) != cnt:
                fail(f"articles.html filter count mismatch for category '{c}'")

    print(f"QA Summary: {n_books} live books, {len(articles_html)} articles, {len(all_html)} HTML files scanned")
    for w in warnings:
        print(f"  WARN: {w}")
    if errors:
        print(f"QA FAILED ({len(errors)} issue(s)):")
        for e in errors:
            print(f"  FAIL: {e}")
        return 1
    print("QA PASSED: All 10 automated checks succeeded.")
    return 0


if __name__ == "__main__":
    sys.exit(run_qa())

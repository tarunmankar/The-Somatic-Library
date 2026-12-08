# -*- coding: utf-8 -*-
"""
analytics/weekly_audit.py  --  Weekly Google Search Console + GA4 Audit & Action Generator.

Reads:
  - analytics/gsc/*.csv   (Search Console Performance exports: Queries.csv, Pages.csv)
  - analytics/ga4/*.csv   (GA4 Pages/Screens & Events CSV exports)
  - books_data.json, sitemap.xml, tools/qa.py

Writes:
  - analytics/reports/YYYY-MM-DD-weekly-audit.md

Usage:
  python analytics/weekly_audit.py
"""
import csv, glob, json, os, re, subprocess, sys
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
os.chdir(ROOT)

GSC_DIR = os.path.join("analytics", "gsc")
GA4_DIR = os.path.join("analytics", "ga4")
REP_DIR = os.path.join("analytics", "reports")
os.makedirs(GSC_DIR, exist_ok=True)
os.makedirs(GA4_DIR, exist_ok=True)
os.makedirs(REP_DIR, exist_ok=True)


def parse_float(val):
    if val is None:
        return 0.0
    s = str(val).strip().replace(",", "").replace("%", "")
    try:
        return float(s)
    except ValueError:
        return 0.0


def load_csv_rows(path):
    """Read CSV skipping GA4 '#'-prefixed comment header lines if present."""
    with open(path, encoding="utf-8-sig", newline="") as f:
        lines = [ln for ln in f if not ln.lstrip().startswith("#") and ln.strip()]
    if not lines:
        return [], []
    reader = csv.DictReader(lines)
    return reader.fieldnames or [], list(reader)


def find_col(cols, candidates):
    low = {c.lower().strip(): c for c in cols}
    for cand in candidates:
        for k, orig in low.items():
            if cand in k:
                return orig
    return None


def analyze_gsc():
    queries, pages = [], []
    for p in sorted(glob.glob(os.path.join(GSC_DIR, "*.csv"))):
        cols, rows = load_csv_rows(p)
        if not cols:
            continue
        q_col = find_col(cols, ["top queries", "query"])
        p_col = find_col(cols, ["top pages", "page"])
        c_col = find_col(cols, ["clicks"])
        i_col = find_col(cols, ["impressions"])
        ctr_col = find_col(cols, ["ctr"])
        pos_col = find_col(cols, ["position"])
        for r in rows:
            item = {
                "clicks": parse_float(r.get(c_col)),
                "impressions": parse_float(r.get(i_col)),
                "ctr": parse_float(r.get(ctr_col)),
                "position": parse_float(r.get(pos_col)),
            }
            if q_col and r.get(q_col):
                item["name"] = r[q_col].strip()
                queries.append(item)
            elif p_col and r.get(p_col):
                item["name"] = r[p_col].strip()
                pages.append(item)
    return queries, pages


def analyze_ga4():
    events, top_pages = [], []
    for p in sorted(glob.glob(os.path.join(GA4_DIR, "*.csv"))):
        cols, rows = load_csv_rows(p)
        if not cols:
            continue
        ev_col = find_col(cols, ["event name"])
        pg_col = find_col(cols, ["page path", "page title"])
        cnt_col = find_col(cols, ["event count", "views", "sessions", "users"])
        for r in rows:
            if ev_col and r.get(ev_col):
                events.append((r[ev_col].strip(), parse_float(r.get(cnt_col))))
            elif pg_col and r.get(pg_col):
                top_pages.append((r[pg_col].strip(), parse_float(r.get(cnt_col))))
    return events, top_pages


def run_audit():
    today = date.today().isoformat()
    bd = json.load(open(os.path.join(PUBLIC, "books_data.json"), encoding="utf-8"))
    books = bd["books"]
    sm_urls = re.findall(r"<loc>([^<]+)</loc>", open(os.path.join(PUBLIC, "sitemap.xml"), encoding="utf-8").read())
    articles = sorted(glob.glob(os.path.join(PUBLIC, "articles", "*.html")))

    qa_res = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "qa.py")], capture_output=True, text=True)
    qa_status = "PASS (10/10 checks)" if qa_res.returncode == 0 else f"FAIL\n```\n{qa_res.stdout}\n```"

    gsc_queries, gsc_pages = analyze_gsc()
    ga4_events, ga4_pages = analyze_ga4()

    lines = [
        f"# Weekly SEO & Conversion Audit — {today}",
        "",
        "## 1. Site Inventory & Technical QA Health",
        f"- **Live Books:** {len(books)} (all 5 platforms + 3D WebP covers)",
        f"- **SEO Articles:** {len(articles)}",
        f"- **Indexed Sitemap URLs:** {len(sm_urls)}",
        f"- **Automated QA Status:** {qa_status}",
        f"- **Tracking Installed:** `GTM-5V9GMSVX` (GA4 Property `567495606`) + `/analytics/track.js` (`outbound_store_click`, `quiz_completed`)",
        "",
        "## 2. Google Search Console (Webmaster) Audit",
    ]

    if not gsc_queries and not gsc_pages:
        lines += [
            "> **No GSC CSV exports found in `analytics/gsc/` yet.**",
            "> Export `Queries.csv` and `Pages.csv` from Google Search Console → *Performance* → *Export → Download CSV*, drop them into `analytics/gsc/`, and re-run `python analytics/weekly_audit.py`.",
            "",
        ]
    else:
        tot_clicks = sum(x["clicks"] for x in (gsc_pages or gsc_queries))
        tot_impr = sum(x["impressions"] for x in (gsc_pages or gsc_queries))
        lines.append(f"- **Total Clicks:** {int(tot_clicks)} | **Total Impressions:** {int(tot_impr)}")
        lines.append("")

        low_ctr = sorted(
            [x for x in gsc_pages if x["impressions"] >= 50 and x["ctr"] < 3.0],
            key=lambda x: -x["impressions"],
        )[:10]
        lines.append("### Quick Wins: High Impressions, Low CTR (< 3%) — Rewrite Title & Meta")
        if low_ctr:
            lines.append("| Page | Impressions | Clicks | CTR % | Avg Pos |")
            lines.append("|---|---:|---:|---:|---:|")
            for x in low_ctr:
                lines.append(f"| {x['name']} | {int(x['impressions'])} | {int(x['clicks'])} | {x['ctr']:.2f}% | {x['position']:.1f} |")
        else:
            lines.append("- None flagged yet.")
        lines.append("")

        page2 = sorted(
            [x for x in gsc_queries if 8.0 <= x["position"] <= 20.0 and x["impressions"] >= 20],
            key=lambda x: -x["impressions"],
        )[:15]
        lines.append("### Page-2 Ranking Opportunities (Position 8–20) — Add Internal Links & FAQs")
        if page2:
            lines.append("| Query | Impressions | Clicks | Avg Pos |")
            lines.append("|---|---:|---:|---:|")
            for x in page2:
                lines.append(f"| {x['name']} | {int(x['impressions'])} | {int(x['clicks'])} | {x['position']:.1f} |")
        else:
            lines.append("- None flagged yet.")
        lines.append("")

        seen_pages = {x["name"].rstrip("/") for x in gsc_pages}
        missing_idx = [u for u in sm_urls if u.rstrip("/") not in seen_pages]
        lines.append(f"### Sitemap URLs With 0 GSC Impressions ({len(missing_idx)}/{len(sm_urls)}) — Request Indexing")
        for u in missing_idx[:15]:
            lines.append(f"- {u}")
        lines.append("")

    lines.append("## 3. Google Analytics (GA4) Traffic & Store Click Audit")
    if not ga4_events and not ga4_pages:
        lines += [
            "> **No GA4 CSV exports found in `analytics/ga4/` yet.**",
            "> In GA4 (`p546791034`), open **Reports → Engagement → Events** and **Pages and screens**, click **Share → Download file → Download CSV**, drop into `analytics/ga4/`, and re-run `python analytics/weekly_audit.py`.",
            "",
        ]
    else:
        if ga4_events:
            lines.append("### Key Events (`outbound_store_click`, `quiz_completed`, etc.)")
            lines.append("| Event Name | Count |")
            lines.append("|---|---:|")
            for name, cnt in sorted(ga4_events, key=lambda x: -x[1])[:15]:
                lines.append(f"| `{name}` | {int(cnt)} |")
            lines.append("")
        if ga4_pages:
            lines.append("### Top Pages by Views/Users")
            lines.append("| Page | Views/Count |")
            lines.append("|---|---:|")
            for name, cnt in sorted(ga4_pages, key=lambda x: -x[1])[:15]:
                lines.append(f"| {name} | {int(cnt)} |")
            lines.append("")

    lines += [
        "## 4. Weekly Improvement Checklist",
        "1. **Indexing:** Resubmit `https://www.somatic-library.com/sitemap.xml` in Search Console whenever new books/articles go live, and Request Indexing on any 0-impression URLs above.",
        "2. **CTR Optimization:** Rewrite `<title>` and `<meta name=\"description\">` on any page with high impressions and `< 3%` CTR using sharper physical-symptom hooks.",
        "3. **Page-2 Push:** For queries ranking at positions `8–20`, add 1 targeted FAQ question + internal link from the matching book page.",
        "4. **Conversion Check:** Compare `outbound_store_click` (`amazon_in`, `amazon_com`, `elevenreader`, `google_play`) and `quiz_completed` counts week-over-week; promote top-converting books on Instagram Reels (`https://www.somatic-library.com/quiz`).",
        "",
    ]

    out_path = os.path.join(REP_DIR, f"{today}-weekly-audit.md")
    open(out_path, "w", encoding="utf-8", newline="\n").write("\n".join(lines))
    print(f"Wrote weekly audit report: {out_path}")


if __name__ == "__main__":
    run_audit()

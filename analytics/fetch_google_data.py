# -*- coding: utf-8 -*-
"""
analytics/fetch_google_data.py  --  Pull live Google Analytics 4 (Data API)
and Google Search Console (Search Analytics API) data via Service Account,
save weekly CSV snapshots, and run weekly_audit.py.

Credentials path (local only, gitignored & firebase-ignored):
  analytics/credentials/service_account.json

Usage:
  python analytics/fetch_google_data.py
"""
import csv, json, os, sys
from datetime import date, timedelta
from urllib.parse import quote
import requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

CRED_PATH = os.path.join("analytics", "credentials", "service_account.json")
GA4_PROPERTY_ID = "567495606"
SCOPES = [
    "https://www.googleapis.com/auth/analytics.readonly",
    "https://www.googleapis.com/auth/webmasters.readonly",
]


def get_token():
    if not os.path.exists(CRED_PATH):
        raise FileNotFoundError(f"Missing service account key at {CRED_PATH}")
    creds = service_account.Credentials.from_service_account_file(CRED_PATH, scopes=SCOPES)
    creds.refresh(Request())
    return creds.token, creds.service_account_email


def write_csv(path, headers, rows):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8", newline="") as f:
        w = csv.writer(f)
        w.writerow(headers)
        w.writerows(rows)


def fetch_ga4(token, bot_email):
    print(f"=== Fetching GA4 Data API (Property {GA4_PROPERTY_ID}, hostName contains somatic-library.com, last 28 days) ===")
    url = f"https://analyticsdata.googleapis.com/v1beta/properties/{GA4_PROPERTY_ID}:runReport"
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    host_filter = {
        "filter": {
            "fieldName": "hostName",
            "stringFilter": {"matchType": "CONTAINS", "value": "somatic-library.com"},
        }
    }

    # 1. Pages report (filtered strictly to somatic-library.com)
    r_pages = requests.post(url, headers=headers, json={
        "dateRanges": [{"startDate": "28daysAgo", "endDate": "today"}],
        "dimensions": [{"name": "pagePath"}],
        "metrics": [{"name": "screenPageViews"}, {"name": "activeUsers"}, {"name": "sessions"}],
        "dimensionFilter": host_filter,
        "orderBys": [{"metric": {"metricName": "screenPageViews"}, "desc": True}],
        "limit": 100,
    }, timeout=30)

    if r_pages.status_code != 200:
        print(f"GA4 ERROR ({r_pages.status_code}): {r_pages.text[:400]}")
        if r_pages.status_code == 403:
            print(f"-> Fix: Grant Viewer role to {bot_email} in GA4 Admin -> Property Access Management (Property {GA4_PROPERTY_ID}) AND enable Google Analytics Data API in Cloud Console.")
        return False

    page_rows = []
    for row in r_pages.json().get("rows", []):
        p = row["dimensionValues"][0]["value"]
        v, u, s = [m["value"] for m in row["metricValues"]]
        page_rows.append([p, v, u, s])
    write_csv("analytics/ga4/pages_28d.csv", ["Page path", "Views", "Active users", "Sessions"], page_rows)
    print(f"GA4 Pages saved (somatic-library.com only): {len(page_rows)} rows -> analytics/ga4/pages_28d.csv")

    # 2. Events report (filtered strictly to somatic-library.com)
    r_ev = requests.post(url, headers=headers, json={
        "dateRanges": [{"startDate": "28daysAgo", "endDate": "today"}],
        "dimensions": [{"name": "eventName"}],
        "metrics": [{"name": "eventCount"}],
        "dimensionFilter": host_filter,
        "orderBys": [{"metric": {"metricName": "eventCount"}, "desc": True}],
        "limit": 100,
    }, timeout=30)
    ev_rows = []
    if r_ev.status_code == 200:
        for row in r_ev.json().get("rows", []):
            ev_rows.append([row["dimensionValues"][0]["value"], row["metricValues"][0]["value"]])
        write_csv("analytics/ga4/events_28d.csv", ["Event name", "Event count"], ev_rows)
        print(f"GA4 Events saved: {len(ev_rows)} rows -> analytics/ga4/events_28d.csv")
    return True


def fetch_gsc(token, bot_email):
    print("\n=== Fetching Google Search Console API (last 28 days) ===")
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    r_sites = requests.get("https://www.googleapis.com/webmasters/v3/sites", headers=headers, timeout=30)
    if r_sites.status_code != 200:
        print(f"GSC ERROR ({r_sites.status_code}): {r_sites.text[:400]}")
        if r_sites.status_code == 403:
            print(f"-> Fix: Enable Google Search Console API in Cloud Console AND add {bot_email} as Restricted/Full user in Search Console -> Settings -> Users and permissions.")
        return False

    entries = r_sites.json().get("siteEntry", [])
    print("Accessible GSC sites:", [e.get("siteUrl") for e in entries])
    site_url = None
    for e in entries:
        u = e.get("siteUrl", "")
        if "somatic-library.com" in u:
            site_url = u
            break
    if not site_url:
        print(f"No somatic-library.com property accessible for {bot_email}.")
        print(f"-> Fix: In Search Console -> Settings -> Users and permissions -> Add user: {bot_email}")
        return False

    end_d = date.today()
    start_d = end_d - timedelta(days=28)
    q_url = f"https://www.googleapis.com/webmasters/v3/sites/{quote(site_url, safe='')}/searchAnalytics/query"

    for dim, fname, col_name in [("query", "Queries.csv", "Top queries"), ("page", "Pages.csv", "Top pages")]:
        r = requests.post(q_url, headers=headers, json={
            "startDate": start_d.isoformat(),
            "endDate": end_d.isoformat(),
            "dimensions": [dim],
            "rowLimit": 250,
        }, timeout=30)
        if r.status_code != 200:
            print(f"GSC {dim} ERROR ({r.status_code}): {r.text[:300]}")
            continue
        rows = []
        for row in r.json().get("rows", []):
            rows.append([
                row["keys"][0],
                int(row.get("clicks", 0)),
                int(row.get("impressions", 0)),
                f"{row.get('ctr', 0) * 100:.2f}%",
                f"{row.get('position', 0):.2f}",
            ])
        write_csv(f"analytics/gsc/{fname}", [col_name, "Clicks", "Impressions", "CTR", "Position"], rows)
        print(f"GSC {dim} saved: {len(rows)} rows -> analytics/gsc/{fname}")

    # Check sitemaps status too
    sm_url = f"https://www.googleapis.com/webmasters/v3/sites/{quote(site_url, safe='')}/sitemaps"
    r_sm = requests.get(sm_url, headers=headers, timeout=30)
    if r_sm.status_code == 200:
        sms = r_sm.json().get("sitemap", [])
        print("GSC Sitemaps:", [(s.get("path"), s.get("lastSubmitted"), s.get("contents")) for s in sms])
    return True


def main():
    token, bot_email = get_token()
    print(f"Authenticated service account: {bot_email}\n")
    ok_ga4 = fetch_ga4(token, bot_email)
    ok_gsc = fetch_gsc(token, bot_email)
    print("\n=== Running weekly_audit.py ===")
    sys.path.insert(0, os.path.join(ROOT, "analytics"))
    import weekly_audit
    weekly_audit.run_audit()
    if not ok_ga4 or not ok_gsc:
        print("\nNote: Some APIs returned permission/setup notes above.")


if __name__ == "__main__":
    main()

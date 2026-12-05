#!/usr/bin/env python3
"""
CampScout - Parks Victoria Availability Scraper

The BookEasy availability grid is rendered client-side via JavaScript.
Static HTTP fetches only return a Handlebars template shell, not data.
This scraper uses Playwright to render each page and extract the populated grid.
"""

import json
import re
import time
from datetime import datetime, timezone
from pathlib import Path

try:
    from playwright.sync_api import sync_playwright
    HAS_PLAYWRIGHT = True
except ImportError:
    HAS_PLAYWRIGHT = False

import requests
from bs4 import BeautifulSoup

BASE_URL = "https://bookings.parks.vic.gov.au"
DATA_DIR = Path(__file__).parent.parent / "data"
AVAILABILITY_DIR = DATA_DIR / "availability"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "Accept-Language": "en-AU,en;q=0.9",
}


def parse_availability_grid(html: str, slug: str, scraped_at: str) -> list[dict]:
    """
    Parse the rendered availability grid HTML into structured records.
    
    The grid structure (after JS rendering):
    - Rows: <tr class="availability-grid-row ...">
    - Site name: <th> in first column
    - Date cells: <td><div class="availability-grid-body-availability available|unavailable">
    
    Dates are stored in the thead <th class="availability-grid-head-date"> elements,
    with <span class="date-name">Mon</span><span class="date-day">6</span><span class="date-month">Dec</span>
    We reconstruct dates from the year context + month + day.
    """
    soup = BeautifulSoup(html, "html.parser")
    records = []

    # Find the availability grid table
    grid = soup.find("table", class_="availability-grid")
    if not grid:
        return []

    # Extract dates from column headers
    date_headers = grid.find_all("th", class_="availability-grid-head-date")
    dates = []
    current_year = datetime.now().year
    for th in date_headers:
        day_span = th.find(class_="date-day")
        month_span = th.find(class_="date-month")
        if not day_span or not month_span:
            dates.append(None)
            continue
        try:
            day = int(day_span.get_text(strip=True))
            month_str = month_span.get_text(strip=True)
            # Parse month name (Jan, Feb, etc.)
            month = datetime.strptime(month_str, "%b").month
            # Handle year wrap (Dec → Jan crosses year)
            year = current_year
            if month < datetime.now().month - 1:
                year = current_year + 1
            date_str = f"{year}-{month:02d}-{day:02d}"
            dates.append(date_str)
        except (ValueError, AttributeError):
            dates.append(None)

    if not dates:
        return []

    # Extract rows
    rows = grid.find_all("tr", class_=re.compile(r"availability-grid-row"))
    for row in rows:
        # Site name from the row header <th>
        name_th = row.find("th", scope="row") or row.find("th")
        if not name_th:
            continue
        # Get the site name text (strip customer name data-cs-mask spans)
        name_parts = []
        for span in name_th.find_all("span"):
            if span.get("data-cs-mask"):
                continue
            text = span.get_text(strip=True)
            if text:
                name_parts.append(text)
        site_name = " ".join(name_parts).strip() or name_th.get_text(strip=True).strip()
        if not site_name:
            continue

        # Availability cells — one per date column
        cells = row.find_all("td")
        for i, cell in enumerate(cells):
            if i >= len(dates) or dates[i] is None:
                continue
            avail_div = cell.find(class_="availability-grid-body-availability")
            if avail_div is None:
                continue
            classes = avail_div.get("class", [])
            available = "available" in classes and "unavailable" not in classes
            records.append({
                "campground_slug": slug,
                "site_name": site_name,
                "date": dates[i],
                "available": 1 if available else 0,
                "scraped_at": scraped_at,
            })

    return records


def scrape_with_playwright(slug: str, operator_id: int, pw_context) -> str | None:
    """Use Playwright to render the campground page and return the grid HTML."""
    url = f"{BASE_URL}/{slug}"
    try:
        page = pw_context.new_page()
        page.goto(url, wait_until="networkidle", timeout=60000)
        
        # Click "View Availability" — BookEasy renders it as div.beg-action-button
        try:
            btn = page.locator(".beg-action-button").filter(has_text="View Availability").first
            btn.click()
            page.wait_for_selector(".availability-grid-row", timeout=20000)
        except Exception:
            try:
                page.wait_for_selector(".availability-grid-row", timeout=10000)
            except Exception:
                pass
        
        html = page.content()
        page.close()
        return html
    except Exception as e:
        print(f"  Playwright error for {slug}: {e}")
        try:
            page.close()
        except Exception:
            pass
        return None


def scrape_campground(slug: str, operator_id: int, control_id: int, name: str, pw_context=None) -> dict:
    """Scrape availability for a single campground."""
    scraped_at = datetime.now(timezone.utc).isoformat()
    print(f"  Scraping {slug} (operatorId={operator_id})...")

    html = None

    # Try Playwright first (renders JS, gets real grid data)
    if pw_context:
        html = scrape_with_playwright(slug, operator_id, pw_context)

    if not html:
        print(f"  ⚠️  Playwright failed or not available for {slug}, skipping")
        return {"slug": slug, "records": [], "error": "fetch_failed"}

    records = parse_availability_grid(html, slug, scraped_at)
    print(f"  → Found {len(records)} availability records")

    # Save to file
    AVAILABILITY_DIR.mkdir(parents=True, exist_ok=True)
    output = {
        "slug": slug,
        "name": name,
        "scraped_at": scraped_at,
        "records": records,
    }
    with open(AVAILABILITY_DIR / f"{slug}.json", "w") as f:
        json.dump(output, f, indent=2)

    return output


def run(limit: int = None):
    if not HAS_PLAYWRIGHT:
        print("❌ Playwright not installed. Run: pip3 install playwright && playwright install chromium")
        return

    campgrounds_path = DATA_DIR / "campgrounds.json"
    if not campgrounds_path.exists():
        print("❌ campgrounds.json not found. Run catalogue.py first.")
        return

    with open(campgrounds_path) as f:
        campgrounds = json.load(f)

    # Only scrape campgrounds with known operatorId
    to_scrape = [cg for cg in campgrounds if cg.get("operator_id") and cg.get("control_id")]
    if limit:
        to_scrape = to_scrape[:limit]

    print(f"Scraping {len(to_scrape)} campgrounds (of {len(campgrounds)} total) with known operatorIds...")
    results = []

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(
            user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
            locale="en-AU",
        )

        for i, cg in enumerate(to_scrape):
            print(f"\n[{i+1}/{len(to_scrape)}] {cg['slug']}")
            result = scrape_campground(
                slug=cg["slug"],
                operator_id=cg["operator_id"],
                control_id=cg["control_id"],
                name=cg.get("name", cg["slug"]),
                pw_context=context,
            )
            results.append(result)
            if i < len(to_scrape) - 1:
                time.sleep(0.5)  # Be a good citizen

        context.close()
        browser.close()

    # Summary
    total_records = sum(len(r.get("records", [])) for r in results)
    errors = [r for r in results if "error" in r]
    print(f"\n✅ Scraping complete:")
    print(f"   {len(results)} campgrounds scraped")
    print(f"   {total_records} availability records")
    if errors:
        print(f"   ⚠️  {len(errors)} errors: {[e['slug'] for e in errors[:10]]}")

    return results


if __name__ == "__main__":
    import sys
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else None
    run(limit=limit)

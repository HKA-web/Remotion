#!/usr/bin/env python3
"""Cross-platform historical basemap downloader (replacement for fetch_basemap.sh)."""
import os
import sys
import urllib.request

YEARS = [1700, 1783, 1800, 1815, 1880, 1900, 1914, 1920, 1930, 1938, 1945, 1960, 1994, 2000, 2010]


def main() -> None:
    if len(sys.argv) < 2:
        print("usage: fetch_basemap.py <year> [outdir=01-assets/maps]")
        sys.exit(1)
    year = int(sys.argv[1])
    outdir = sys.argv[2] if len(sys.argv) > 2 else os.path.join("01-assets", "maps")
    os.makedirs(outdir, exist_ok=True)

    best = YEARS[0]
    for y in YEARS:
        if y <= year:
            best = y

    out_path = os.path.join(outdir, f"world_{best}.geojson")
    if not (os.path.exists(out_path) and os.path.getsize(out_path) > 0):
        url = f"https://raw.githubusercontent.com/aourednik/historical-basemaps/master/geojson/world_{best}.geojson"
        req = urllib.request.Request(url, headers={"User-Agent": "DocumentaryStudio/1.0"})
        with urllib.request.urlopen(req, timeout=60) as resp, open(out_path, "wb") as f:
            f.write(resp.read())

    print(f"basemap for {year} -> {out_path} (closest available year {best})")


if __name__ == "__main__":
    main()

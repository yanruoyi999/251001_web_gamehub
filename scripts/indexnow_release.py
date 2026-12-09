"""Notify IndexNow using the sitemap at two verified Cloudflare releases."""

import argparse
import datetime as dt
import json
import os
import re
import subprocess
import sys
import xml.etree.ElementTree as ET
from pathlib import Path
from urllib.parse import urljoin, urlsplit


ORIGIN = "https://www.lumagamehub.com"
RELEASE_MARKER = "/.well-known/luma-release"
SITEMAP_NAMESPACE = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
UTC = dt.timezone.utc


def timestamp(value, today):
    try:
        result = dt.datetime.fromisoformat(value)
        if len(value) == 10:
            result = result.replace(tzinfo=UTC)
        if result.tzinfo is not None and result.astimezone(UTC).date() <= today:
            return result.timestamp()
    except ValueError:
        pass
    return None


def parse_sitemap(xml, today=None):
    today = today or dt.datetime.now(UTC).date()
    try:
        root = ET.fromstring(xml)
    except ET.ParseError as error:
        raise ValueError("Expected well-formed production sitemap XML") from error
    if root.tag != SITEMAP_NAMESPACE + "urlset":
        raise ValueError("Expected the production sitemap URL set")

    urls = {}
    for entry in root.findall(SITEMAP_NAMESPACE + "url"):
        location = entry.findtext(SITEMAP_NAMESPACE + "loc", "").strip()
        parsed = urlsplit(location)
        if (f"{parsed.scheme}://{parsed.netloc}" != ORIGIN or not parsed.path
                or parsed.query or parsed.fragment):
            raise ValueError("Sitemap contains a location outside the canonical production URL set")
        modified = timestamp(entry.findtext(SITEMAP_NAMESPACE + "lastmod", "").strip(), today)
        if location in urls and urls[location] != modified:
            raise ValueError("Sitemap contains conflicting timestamps for one location")
        urls[location] = modified
    if not urls:
        raise ValueError("Expected a nonempty production sitemap")
    return urls


def changed_urls(before, after):
    return [
        url for url, modified in after.items()
        if url not in before or (
            modified is not None and before[url] is not None and modified > before[url]
        )
    ]


def read_production(path):
    result = subprocess.run([
        "curl", "--silent", "--show-error", "--max-time", "15", "--suppress-connect-headers",
        "--header", "Cache-Control: no-cache", "--header", "DNT: 1",
        "--write-out", "\n%{http_code}\n%header{x-vercel-id}", ORIGIN + path,
    ], capture_output=True, text=True, timeout=20)
    if result.returncode != 0:
        raise ValueError(f"Could not read the canonical Cloudflare response for {path}")
    body, status, origin_header = result.stdout.rsplit("\n", 2)
    if status != "200" or origin_header:
        raise ValueError(f"Could not verify the canonical Cloudflare response for {path} ({status})")
    return body.strip()


def capture():
    first = read_production(RELEASE_MARKER)
    if not re.fullmatch(r"[0-9a-f]{40}", first):
        raise ValueError("Production returned an invalid release marker")
    urls = parse_sitemap(read_production(f"/sitemap.xml?indexnow_release={first}"))
    if read_production(RELEASE_MARKER) != first:
        raise ValueError("Production changed while collecting the sitemap")
    return {"sha": first, "urls": urls}


def report(message):
    print(message, flush=True)
    if summary := os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(summary, "a", encoding="utf-8") as file:
            file.write(message + "\n\n")


def require_release(current, expected):
    if current["sha"] != expected:
        raise ValueError(f"Expected production {expected}; observed {current['sha']}")


def notify(urls):
    command = ["pnpm", "seo:indexnow"]
    for url in urls:
        command.extend(["--url", url])
    result = subprocess.run(command, capture_output=True, text=True, timeout=60)
    if result.returncode != 0:
        raise ValueError(result.stderr.strip() or "IndexNow command failed")
    report(result.stdout.strip())


def publish(before, expected):
    current = capture()
    require_release(current, expected)
    if before["sha"] == current["sha"]:
        report(f"IndexNow skipped: {expected} was already live before this run.")
        return
    changed = changed_urls(before["urls"], current["urls"])
    if not changed:
        report(f"IndexNow skipped: {before['sha']} → {expected} yielded no new URL or newer lastmod.")
        return
    report(f"IndexNow candidates for {before['sha']} → {expected}:\n\n" + "\n".join(f"- {url}" for url in changed))
    require_release({"sha": read_production(RELEASE_MARKER)}, expected)
    notify(changed)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("phase", choices=("capture", "publish", "manual"))
    parser.add_argument("--snapshot", type=Path)
    parser.add_argument("--sha")
    args = parser.parse_args()
    if args.phase != "manual" and args.snapshot is None:
        parser.error("--snapshot is required for capture and publish")
    if args.phase != "capture" and not re.fullmatch(r"[0-9a-f]{40}", args.sha or ""):
        parser.error("--sha must be the complete production commit")
    try:
        if args.phase == "capture":
            before = capture()
            args.snapshot.write_text(json.dumps(before), encoding="utf-8")
            report(f"IndexNow baseline recorded for {before['sha']} ({len(before['urls'])} URLs).")
        elif args.phase == "publish":
            publish(json.loads(args.snapshot.read_text(encoding="utf-8")), args.sha)
        else:
            current = capture()
            require_release(current, args.sha)
            urls = list(dict.fromkeys(
                urljoin(ORIGIN, url) for url in os.environ.get("INDEXNOW_MANUAL_URLS", "").split()
            ))
            if not urls or any(url not in current["urls"] for url in urls):
                raise ValueError("Every explicit URL must be in the current production sitemap")
            report(f"Manual IndexNow candidates for {args.sha}:\n\n" + "\n".join(f"- {url}" for url in urls))
            require_release({"sha": read_production(RELEASE_MARKER)}, args.sha)
            notify(urls)
    except (OSError, ValueError, subprocess.TimeoutExpired) as error:
        report(f"IndexNow {args.phase} incomplete: {error}")
        sys.exit(1)


if __name__ == "__main__":
    main()

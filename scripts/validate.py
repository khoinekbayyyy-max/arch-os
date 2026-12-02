#!/usr/bin/env python3
"""Validate the manually reviewed catalog. Run before deployment."""
import json
import re
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit
ROOT = Path(__file__).resolve().parents[1]

def load(path):
    return json.loads((ROOT/path).read_text(encoding="utf-8"))

def date(value):
    if not isinstance(value, str) or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", value):
        raise ValueError("invalid date: " + repr(value))
    datetime.strptime(value, "%Y-%m-%d")

def url(value):
    p = urlsplit(value or "")
    if p.scheme != "https" or not p.hostname:
        raise ValueError("expected HTTPS URL: " + repr(value))

def validate_catalog(data):
    problems = []
    entries = data.get("items")
    if not isinstance(entries, list) or not entries:
        return ["Catalog must contain a nonempty items list"]
    ids = set()
    for i, item in enumerate(entries):
        where = "items[{}]".format(i)
        try:
            identifier = item["id"]
            assert isinstance(identifier, str) and re.fullmatch(r"[a-z0-9][a-z0-9_-]+", identifier)
            assert identifier not in ids, "duplicate ID " + identifier
            ids.add(identifier)
            assert item.get("name") and isinstance(item["name"], str)
            url(item.get("source"))
            assert item.get("eligibilityClass") in {"year3_eligible", "not_year3", "needs_review"}
            months = item.get("watchMonths", [])
            assert isinstance(months, list) and all(isinstance(x, int) and 1 <= x <= 12 for x in months)
            assert len(set(months)) == len(months)
            if item.get("verified"):
                assert item.get("verifiedAt"), "verified item missing review date"
                date(item["verifiedAt"])
                d = item["deadline"]
                date(d["date"])
                url(item["source"])
                if d.get("isoUtc"):
                    utc = datetime.strptime(d["isoUtc"], "%Y-%m-%dT%H:%M:%SZ")
                    assert abs((utc.date()-datetime.strptime(d["date"], "%Y-%m-%d").date()).days) <= 1
                else:
                    assert d.get("precision") == "date_only", "time unknown must be explicit"
            if item.get("archived"):
                assert not item.get("verified"), "archived event must not masquerade as active"
            historic = item.get("historicalDeadline")
            if historic:
                date(historic["date"])
                url(historic["source"])
                assert not item.get("verified"), "verified edition should not show an overlapping tentative deadline"
        except (AssertionError, KeyError, TypeError, ValueError) as exc:
            problems.append("{}: {}".format(where, str(exc) or "validation failed"))
    return problems

def validate_feeds():
    problems = []
    discovery = load("data/discoveries.json")
    items = discovery.get("items", [])
    if not isinstance(items, list) or len(items)>100:
        return ["Discovery feed must be <=100 items"]
    seen = set()
    for item in items:
        try:
            url(item.get("url"))
            assert item["url"] not in seen
            seen.add(item["url"])
            assert isinstance(item["title"], str) and len(item["title"]) >= 8
            assert item.get("verified") is False, "Discovery cannot imply verification"
        except (AssertionError, KeyError, TypeError, ValueError) as exc:
            problems.append("Discovery: "+str(exc))
    return problems

def validate_social():
    problems = []
    sources = load("data/social-sources.json")
    feed = load("data/social-discoveries.json")
    pages, entries = sources.get("sources", []), feed.get("items", [])
    ids = set()
    for p in pages:
        try:
            assert p["id"] not in ids, "duplicate source ID"
            ids.add(p["id"])
            url(p.get("url"))
            assert p.get("name")
            assert p.get("access") in {"authenticated_read_tested", "indexed_only_not_tested"}
        except (AssertionError, KeyError, ValueError, TypeError) as ex:
            problems.append("Social source: "+str(ex))
    seen = set()
    for item in entries:
        try:
            assert item["sourceId"] in ids, "unknown source"
            url(item.get("postUrl"))
            assert item["postUrl"] not in seen, "duplicate Facebook post"
            seen.add(item["postUrl"])
            assert item.get("kind") in {"call_for_entries","deadline_change","results","event"}
            assert item.get("status") in {"needs_review","cataloged_pending_organizer","closed","closed_deadline_passed"}
            assert item.get("verified") is not True, "Facebook post cannot auto-verify official deadline"
            if item.get("deadline"): date(item["deadline"])
            if item.get("postedAt"): date(item["postedAt"])
        except (AssertionError, KeyError, ValueError, TypeError) as ex:
            problems.append("Social item: "+str(ex))
    for chk in feed.get("checks", []):
        if chk.get("sourceId") not in ids:
            problems.append("Unknown Facebook source in checks")
    return problems

if __name__ == "__main__":
    problems = validate_catalog(load("data/catalog.json"))+validate_feeds()+validate_social()
    if problems:
        print("\n".join("ERROR: "+x for x in problems))
        raise SystemExit(1)
    print("PASS: catalog, deadlines, year-3 flags and candidate feed validated")

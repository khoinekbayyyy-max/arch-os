#!/usr/bin/env python3
"""ARCH Competition source discovery.

This is a conservative *lead finder*, not a verification engine. It only
publishes candidate links and source health. It never mutates catalog.json.
stdlib-only; designed for scheduled GitHub Actions.
"""
import json
import re
import sys
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
SOURCES = [
    ("ArchDaily Student Competitions", "https://www.archdaily.com/student-competitions", "archdaily.com", "editorial"),
    ("ArchDaily Competitions", "https://www.archdaily.com/architecture-competitions", "archdaily.com", "editorial"),
    ("iF Student Award", "https://ifdesign.com/en/if-design-student-award", "ifdesign.com", "organizer"),
    ("INSPIRELI", "https://www.inspireli.com/en/", "inspireli.com", "organizer"),
    ("Architecture MasterPrize", "https://architectureprize.com/", "architectureprize.com", "organizer"),
    ("Holcim Foundation", "https://www.holcimfoundation.org/", "holcimfoundation.org", "organizer"),
    ("Buildner", "https://www.buildner.com/", "buildner.com", "organizer"),
    ("Tạp chí Kiến trúc VN", "https://www.tapchikientruc.com.vn/", "tapchikientruc.com.vn", "editorial"),
    ("Tạp chí Kiến trúc · Cuộc thi trong nước", "https://www.tapchikientruc.com.vn/category/cuoc-thi/ct-trong-nuoc", "tapchikientruc.com.vn", "editorial"),
    ("ĐH Kiến trúc TP.HCM", "https://uah.edu.vn/", "uah.edu.vn", "university"),
    ("ĐH Kiến trúc Hà Nội", "https://hau.edu.vn/", "hau.edu.vn", "university"),
    ("Khoa Kiến trúc HAU · Công bố cuộc thi", "https://archihau.edu.vn/", "archihau.edu.vn", "university"),
    ("HUTECH Kiến trúc Xây dựng", "https://www.hutech.edu.vn/khoaktxd/", "hutech.edu.vn", "university"),
    ("AYDA Việt Nam", "https://ayda.com.vn/", "ayda.com.vn", "organizer"),
    ("ASDA Việt Nam", "https://asda.americanstandard-apac.com/vn/", "americanstandard-apac.com", "organizer"),
    ("Buildner · Architecture Competitions", "https://architecturecompetitions.com/", "architecturecompetitions.com", "organizer"),
    ("Tamayouz Award", "https://www.tamayouz-award.com/", "tamayouz-award.com", "organizer"),
    ("TOSTEM Asia Design Award", "https://www.tostemasia.com/TADA/vn/index", "tostemasia.com", "organizer"),
    ("Khoa Kiến trúc DTU", "https://kkientruc.duytan.edu.vn/cac-cuoc-thi-kien-truc-thiet-ke", "kkientruc.duytan.edu.vn", "university"),
    ("VNIA Hội Nội thất Việt Nam", "https://vnia.vn/", "vnia.vn", "organizer"),
    ("YAC Young Architects Competitions", "https://www.youngarchitectscompetitions.com/", "youngarchitectscompetitions.com", "organizer"),
    ("Volume Zero Competitions", "https://volumezerocompetitions.com/", "volumezerocompetitions.com", "organizer"),
    ("Illustrarch Competitions", "https://illustrarch.com/listings/competitions", "illustrarch.com", "editorial"),
    ("IIDA Competitions", "https://iida.org/competitions-awards", "iida.org", "organizer"),
    ("AZURE Competitions", "https://www.azuremagazine.com/competitions/", "azuremagazine.com", "editorial"),
    ("eVolo Competitions", "https://www.evolo.us/category/competition/", "evolo.us", "organizer"),
    ("Saint-Gobain Architecture Student Contest", "https://architecture-student-contest.saint-gobain.com/", "architecture-student-contest.saint-gobain.com", "organizer"),
    ("ICC AUA Competitions", "https://competitions.iccaua.com/", "competitions.iccaua.com", "organizer"),
    ("Chi hội / Kiến trúc cảnh quan", "https://www.ktcq.edu.vn/", "ktcq.edu.vn", "editorial"),
    ("Genesis Eco", "https://genesiseco.vn/", "genesiseco.vn", "organizer"),
    ("Tạp chí Kiến trúc Việt Nam", "https://kientrucvietnam.org.vn/", "kientrucvietnam.org.vn", "editorial"),
    ("ĐH Thủ Dầu Một", "https://tdmu.edu.vn/", "tdmu.edu.vn", "university"),
    ("Prime Group", "https://www.prime.vn/vi/", "prime.vn", "organizer"),
    ("DesignPlus", "https://www.designplus.vn/", "designplus.vn", "editorial"),
    ("Golden Trezzini", "https://www.goldtrezzini.ru/en/", "goldtrezzini.ru", "organizer"),
    ("UIA-HYP CUP", "https://hypcup.uedmagazine.net/", "hypcup.uedmagazine.net", "organizer"),
    ("Khoa Kiến trúc HAU · Cuộc thi", "https://archihau.edu.vn/cuoc-thi-giai-thuong/", "archihau.edu.vn", "university"),
    ("CIE · Tin ánh sáng", "https://cie.co.at/news-and-events/news", "cie.co.at", "organizer"),
    ("AwardWatch Architecture", "https://www.awardwatch.net/categories/architecture", "awardwatch.net", "editorial"),
    ("ArchUp Competitions", "https://archup.net/competitions/", "archup.net", "editorial"),
    ("VietnamArchi", "https://vietnamarchi.vn/", "vietnamarchi.vn", "editorial"),
    ("IKI Co-creation", "https://ikicocreation.ikivillage.vn/", "ikicocreation.ikivillage.vn", "organizer"),
]
NEGATIVE = re.compile(
    r"\b(winner|winners|winning|jury|juror|judge|judges|judging|"
    r"celebration|interview|awardee|alumni|laureate|"
    r"award ceremony|press release|featured news|icons of|"
    r"results|past edition|gallery|archive|firm of the year|"
    r"trao giải|ban giám khảo|công bố kết quả|quán quân|vinh danh|"
    r"giành|dẫn đầu|xuất sắc|á quân|giải nhất|đạt giải|"
    r"tổng kết|tìm hiểu lịch sử|supervision of the construction|"
    r"the program recognizes)\b", re.I)
POSITIVE = re.compile(
    r"\b(open call|call for (entries|submissions|projects)|"
    r"applications open|submit your|submission|register now|"
    r"architecture competition|architectural competition|"
    r"design competition|student design challenge|student project awards|"
    r"student architecture award|design award 20\d\d|"
    r"competition 20\d\d|competitions 20\d\d|cuộc thi|giải thưởng|"
    r"phát động|mở đăng ký|nhận đăng ký|nộp bài dự thi)\b", re.I)
RELEVANCE = re.compile(
    r"\b(architect|urban|interior|design|student|pavilion|"
    r"public space|landscape|housing|built environment|"
    r"structure|building|kiến trúc|nội thất|sinh viên|"
    r"cảnh quan|đô thị|quy hoạch|xây dựng|thiết kế)\b", re.I)
BAD_PATH = re.compile(
    r"/(login|account|privacy|cookies?|terms|about|contact|"
    r"newsletters?|jury|judge|winners?|archives?|"
    r"press|media|team|career|job|faqs?|categories)/?", re.I)

class Anchors(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.links = []
        self.href = None
        self.text = []
        self.ignore = 0
    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style", "noscript"):
            self.ignore += 1
        if tag == "a" and not self.ignore:
            self.href = dict(attrs).get("href", "")
            self.text = []
    def handle_data(self, value):
        if self.href is not None and not self.ignore:
            self.text.append(value)
    def handle_endtag(self, tag):
        if tag == "a" and self.href is not None:
            title = " ".join(" ".join(self.text).split())
            if title:
                self.links.append((title[:190], self.href))
            self.href = None
            self.text = []
        if tag in ("script", "style", "noscript"):
            self.ignore = max(0, self.ignore - 1)

def normalize(href, base, host):
    parsed = urllib.parse.urlparse(urllib.parse.urljoin(base, href))
    name = (parsed.hostname or "").lower()
    if parsed.scheme != "https" or not (name == host or name.endswith("." + host)):
        return None
    if not parsed.path.strip("/") or BAD_PATH.search(parsed.path):
        return None
    if host == "kkientruc.duytan.edu.vn" and not parsed.path.startswith("/cac-cuoc-thi-kien-truc-thiet-ke/"):
        return None
    return urllib.parse.urlunparse(("https", name, parsed.path.rstrip("/"), "", "", ""))

def accepted(title, url, year=2026):
    text = (title + " " + urllib.parse.urlparse(url).path.replace("-", " ")).lower()
    if len(title) < 18 or NEGATIVE.search(text):
        return False
    # Exclude unrelated campus activities and retrospective Vietnamese award stories.
    if re.search(r"\b(ca hát|nói tiếng|kiến voice|giải ba|giải nhì|giải tư|giải khuyến khích|khẳng định vị thế)\b", text, re.I):
        return False
    if urllib.parse.urlparse(url).path.startswith("/category/"):
        return False
    if BAD_PATH.search(urllib.parse.urlparse(url).path):
        return False
    if not (POSITIVE.search(text) and RELEVANCE.search(text)):
        return False
    # Reject old-year-specific articles. Leave undated campaigns for review.
    years = [int(y) for y in re.findall(r"\b20\d\d\b", text)]
    if years and max(years) < year:
        return False
    return True

def request(url):
    req = urllib.request.Request(url, headers={
        "User-Agent": "Mozilla/5.0 (compatible; ARCH-Competition-Radar/2.0; public research)",
        "Accept": "text/html,application/xhtml+xml",
    })
    with urllib.request.urlopen(req, timeout=17) as response:
        content_type = response.headers.get("Content-Type", "").lower()
        if "html" not in content_type and "text" not in content_type:
            raise ValueError("Non-HTML source")
        return response.read(1500000).decode("utf-8", "replace")

def load(filename, default):
    path = DATA / filename
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default

def dump(filename, document):
    path = DATA / filename
    path.write_text(json.dumps(document, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

def known_campaign(title, url, catalog):
    text = title.casefold()
    # Keep potential deadline changes visible for manual review.
    if re.search(r"gia hạn|điều chỉnh|deadline extension|extended deadline|new deadline", text):
        return False
    # Same-edition mirrors only; never suppress a future edition on name alone.
    mirrors = (
        ("trịnh hữu ngọc", "trinh-huu-ngoc-2026", "2026"),
        ("kiến trúc xanh sinh viên", "green-student-vn", "2026"),
        ("architecture masterprize", "amp", "2026"),
        ("iida student design competition", "iida-student-2027", "2027"),
        ("house of poetry", "yac-house-poetry-2026", "2026"),
        ("lơ ngơ design awards", "lo-ngo-design-awards-2027", "2027"),
    )
    for phrase, identifier, edition in mirrors:
        if phrase in text and edition in text and any(x.get("id") == identifier for x in catalog):
            return True
    # Suppress announcement mirrors for existing, already-reviewed editions.
    if "hutech" in text and "sáng tạo" in text and "kiến trúc" in text:
        return any(x.get("id") == "hutech-green-2026" and x.get("verified") for x in catalog)
    if "oak moon pavilion" in text:
        return any(x.get("id") == "buildner-oak-moon-2027" and x.get("verified") for x in catalog)
    if "archdaily student project awards" in text:
        entry = next((x for x in catalog if x.get("id") == "archdaily-2027"), None)
        if entry and (str(entry.get("edition", "2027")) in text or not re.search(r"20\d\d", text)):
            return True
    if "student architecture award" in text and "architectureprize.com/" in url:
        return any(x.get("id") == "amp" and x.get("verified") for x in catalog)
    return False

def group_key(item):
    text = (item.get("title") or "").casefold()
    if "không gian sáng tạo 2026" in text and "hà nội" in text:
        return "hanoi-creative-space-2026"
    if "thiết kế công trình" in text and "thiên tai" in text:
        return "vn-disaster-adaptation-architecture"
    if "xignux" in text and "udem" in text:
        return "xignux-udem"
    return item.get("url", "")

def main():
    now = datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")
    current_year = datetime.now(timezone.utc).year
    prior = load("discoveries.json", {"items": []})
    stored = {}
    # Prune stale/noisy legacy candidates; do not rewrite editorial catalog.
    for item in prior.get("items", []):
        if not isinstance(item, dict) or not item.get("url") or not item.get("title"):
            continue
        if not accepted(item["title"], item["url"], current_year):
            continue
        if item["url"] not in stored:
            stored[item["url"]] = item
    catalog = load("catalog.json", {"items": []})
    checks, failures, seen, new = [], [], set(), 0
    def inspect_source(record):
        name, source, host, source_kind = record
        try:
            parser = Anchors()
            parser.feed(request(source))
            accepted_links = []
            for title, href in parser.links:
                url = normalize(href, source, host)
                if url and accepted(title, url, current_year):
                    accepted_links.append((title, url))
            return record, accepted_links, None
        except Exception as error:
            return record, [], str(error)[:160]

    # Network isolation: one dead or bot-blocked site cannot stall every source.
    with ThreadPoolExecutor(max_workers=6) as executor:
        futures = [executor.submit(inspect_source, record) for record in SOURCES]
        for future in as_completed(futures):
            record, links, failure = future.result()
            name, source, host, source_kind = record
            if failure:
                failures.append({"source": name, "url": source, "reason": failure})
                checks.append({"source": name, "url": source, "status": "error", "message": failure})
                continue
            accepted_here = 0
            for title, url in links:
                seen.add(url)
                if known_campaign(title, url, catalog.get("items", [])):
                    continue
                if url in stored:
                    stored[url]["lastSeenAt"] = now
                    continue
                if accepted_here >= 16:
                    continue
                stored[url] = {
                    "title": title, "url": url, "publisher": name,
                    "sourceType": source_kind, "firstSeenAt": now,
                    "lastSeenAt": now, "verified": False,
                    "reviewStatus": "candidate", "year3Eligibility": "unknown"
                }
                accepted_here += 1
                new += 1
            checks.append({"source": name, "url": source, "status": "ok", "candidatesAdded": accepted_here})
    checks.sort(key=lambda x: x["source"])
    failures.sort(key=lambda x: x["source"])
    # Known contests and already-covered campaigns must not appear as 'new'.
    # Keep the original curated catalog separate; discovery cannot modify it.
    catalog_urls = set()
    for entry in catalog.get("items", []):
        if isinstance(entry, dict):
            for field in ("source", "eligibilitySource"):
                if entry.get(field):
                    catalog_urls.add(entry[field].split("?")[0].rstrip("/"))
    stored = {url: item for url, item in stored.items() if url not in catalog_urls and not known_campaign(item["title"], url, catalog.get("items", []))}
    # Freshness-first: avoid letting candidate feed accumulate unrelated links forever.
    unique = {}
    for item in sorted(stored.values(), key=lambda x: x.get("lastSeenAt", x.get("firstSeenAt", "")), reverse=True):
        key = group_key(item)
        if key not in unique:
            unique[key] = item
    candidates = list(unique.values())[:100]
    good = len(checks) - len(failures)
    dump("discoveries.json", {
        "schemaVersion": 2,
        "updatedAt": now,
        "disclaimer": "Unverified links. A match is NOT evidence of an open competition, year-3 eligibility or deadline.",
        "items": candidates,
    })
    dump("status.json", {
        "checkedAt": now, "sourcesChecked": len(SOURCES),
        "ok": good, "errors": failures, "checks": checks,
        "newCandidates": new, "candidatesInFeed": len(candidates),
        "mode": "discovery_only", "health": "ok" if not failures else ("partial" if good else "down"),
    })
    print(f"ARCH Competition: {good}/{len(SOURCES)} sources, {new} new leads, {len(candidates)} saved, {len(failures)} errors.")
    if good == 0:
        print("WARNING: All sources unavailable; no proof of an up-to-date radar.", file=sys.stderr)

if __name__ == "__main__":
    main()

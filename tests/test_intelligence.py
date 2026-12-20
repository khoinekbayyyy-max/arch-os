import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from intelligence import extract, evidence_hash, allowed, targets, TextPage, decode_page
class IntelligenceTests(unittest.TestCase):
    def test_legacy_organizer_pages(self):
        jp = '<meta http-equiv="Content-Type" content="text/html; charset=Shift_JIS">提出期限 2026年10月1日'
        self.assertEqual(decode_page(jp.encode("cp932")), jp)
        self.assertTrue(extract(decode_page(jp.encode("cp932")))["deadline"])
        cn = "报名截止日期 2027年7月15日"
        self.assertEqual(decode_page(cn.encode("gbk"), "GB2312"), cn)
        self.assertEqual(decode_page(cn.encode(), "gbk"), cn)
        self.assertEqual(decode_page(b"\xff", "unknown"), "\ufffd")

    def test_alternate_rules_are_checked_once(self):
        base = "https://example.com/"
        item = dict(id="test", name="Test", source=base, eligibilitySource=base,
                    alternateRules=base+"cn", feeSource=base+"fees")
        self.assertEqual([x["url"] for x in targets([item], [])], [base, base+"cn", base+"fees"])

    def test_east_asian_rules_remain_evidence_only(self):
        for rule, date in [
            ("参赛资格：本科生\n报名截止日期：2027 年 7 月 15 日24时。\n参赛费用按展板计算", "7 月 15 日"),
            ("応募資格\n大学に在籍する学生\n作品提出締切\n2027年3月11日（木）17時必着\n登録料5,000円", "3月11日"),
        ]:
            with self.subTest(rule=rule):
                result=extract(rule)
                self.assertTrue(any(date in s for s in result["deadline"]))
                self.assertTrue(result["eligibility"])
                self.assertTrue(result["other"])
        self.assertFalse(extract("応募締切は未定\n报名时间待定")["deadline"])

    def test_all_current_catalog_sources_fit_scan(self):
        from scan import load
        catalog = load("catalog.json", {})["items"]
        expected = {t["url"] for item in catalog for t in targets([item], [])}
        self.assertEqual(expected, {t["url"] for t in targets(catalog, [])})

    def test_evidence_preserves_words(self):
        data=extract("Competition 2027\nSubmission deadline: 31 January 2027\nUndergraduate students are eligible.\nEntry fee: $10")
        self.assertTrue(any("31 January 2027" in q for q in data["deadline"]))
        self.assertTrue(any("Undergraduate students" in q for q in data["eligibility"]))
        self.assertTrue(data["other"])
    def test_no_guessed_deadline(self):
        self.assertEqual(extract("Deadline to be announced.")["deadline"],[])
    def test_change_fingerprint(self):
        self.assertNotEqual(evidence_hash(extract("Deadline: 2027-01-31")),evidence_hash(extract("Deadline: 2027-02-28")))
    def test_source_limits(self):
        domains={"example.com","facebook.com"}
        self.assertTrue(allowed("https://www.example.com/a",domains))
        for u in ("https://example.com.evil.net/","http://example.com/","https://user@example.com/","https://facebook.com/a","https://example.com:8443/"):
            self.assertFalse(allowed(u,domains))
    def test_deduplicate_and_skip_social(self):
        c=[{"id":"a","name":"A","source":"https://example.com/a","eligibilitySource":"https://example.com/a"},{"id":"b","name":"B","source":"https://facebook.com/b"}]
        d=[{"title":"Duplicate","url":"https://example.com/a"},{"title":"New","url":"https://example.com/b"}]
        self.assertEqual(len(targets(c,d)),2)
    def test_html_ignores_script(self):
        p=TextPage()
        p.feed("<script>Deadline: 2027-01-01</script><p>Deadline: 2027-02-01</p>")
        self.assertNotIn("2027-01-01","".join(p.parts))
if __name__=="__main__":
    unittest.main()

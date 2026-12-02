import unittest
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import scan
from validate import load, validate_catalog, validate_feeds

class Quality(unittest.TestCase):
    def test_catalog_schema(self):
        self.assertEqual([], validate_catalog(load("data/catalog.json")))
    def test_candidate_feed(self):
        self.assertEqual([], validate_feeds())
    def test_reject_false_positive_jury(self):
        self.assertFalse(scan.accepted("Valerie Schweitzer Jury Award", "https://architectureprize.com/jury/valerie-schweitzer"))
    def test_reject_winner_news(self):
        self.assertFalse(scan.accepted("2026 Architecture MasterPrize Winners Celebration", "https://architectureprize.com/2026-winners"))
    def test_accept_student_competition(self):
        self.assertTrue(scan.accepted("Open Call for Architecture Students: Design Competition 2027", "https://www.archdaily.com/1180000/open-call-for-architecture-students-design-competition-2027"))
    def test_reject_stale_year(self):
        self.assertFalse(scan.accepted("Design Competition 2022 for Architecture Students", "https://www.archdaily.com/2022/architecture-design-competition", 2026))
    def test_domain_restriction(self):
        self.assertIsNone(scan.normalize("https://example.com/contest", "https://www.archdaily.com/student-competitions", "archdaily.com"))
    def test_reject_vietnamese_award_results(self):
        self.assertFalse(scan.accepted("Sinh viên HAU giành giải Nhất cuộc thi thiết kế kiến trúc 2026", "https://hau.edu.vn/tin/contest"))
        self.assertFalse(scan.accepted("Trường Đại học Kiến trúc dẫn đầu giải thưởng năm 2026", "https://hau.edu.vn/tin/awards"))
    def test_known_campaign_suppression(self):
        reviewed=[{"id":"archdaily-2027","edition":"2027"},{"id":"amp","verified":True}]
        self.assertTrue(scan.known_campaign("Open Call for ArchDaily Student Project Awards 2027","https://www.archdaily.com/123",reviewed))
        self.assertFalse(scan.known_campaign("Student Architecture Award 2027","https://example.org/student-award",reviewed))
    def test_campaign_key(self):
        self.assertEqual(scan.group_key({"title":"Xignux UDEM Design Competition","url":"a"}),"xignux-udem")
    def test_strip_tracking_parameters(self):
        link=scan.normalize("/1180001/student-design-competition-2027?utm_source=ref", "https://www.archdaily.com/student-competitions", "archdaily.com")
        self.assertEqual(link, "https://www.archdaily.com/1180001/student-design-competition-2027")

if __name__=="__main__":
    unittest.main()

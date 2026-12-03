import unittest
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "scripts"))
import scan
from validate import load, validate_catalog, validate_feeds

class Quality(unittest.TestCase):
    def test_social_sources(self):
        from validate import validate_social
        self.assertEqual([], validate_social())
    def test_social_results_are_not_open_calls(self):
        feed=load("data/social-discoveries.json")
        self.assertEqual(next(x for x in feed["items"] if x["contestId"]=="psp")["status"],"closed")
        self.assertEqual(next(x for x in feed["items"] if x["contestId"]=="bamboo")["status"],"closed_deadline_passed")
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
    def test_dtu_competition_category_is_not_a_candidate(self):
        url = "https://kkientruc.duytan.edu.vn/cac-cuoc-thi-kien-truc-thiet-ke"
        self.assertIsNone(scan.normalize(url,url,"kkientruc.duytan.edu.vn"))
    def test_dtu_article_eligible_and_success_story_filtered(self):
        base = "https://kkientruc.duytan.edu.vn/cac-cuoc-thi-kien-truc-thiet-ke"
        path = "/cac-cuoc-thi-kien-truc-thiet-ke/the-oak-moon-pavilion-2027"
        article = scan.normalize(path,base,"kkientruc.duytan.edu.vn")
        self.assertEqual(article, "https://kkientruc.duytan.edu.vn" + path)
        self.assertTrue(scan.accepted("THE OAK MOON PAVILION 2027 – CUỘC THI THIẾT KẾ KIẾN TRÚC QUỐC TẾ DÀNH CHO SINH VIÊN",article,2026))
        self.assertFalse(scan.accepted("Sinh viên DTU giành giải nhất cuộc thi kiến trúc",article,2026))
    def test_dtu_hanoi_extension_is_same_competition(self):
        a=scan.group_key({"title":"Thông báo gia hạn Cuộc thi Thiết kế Không gian sáng tạo 2026: Hà Nội – Đánh thức không gian đô thị","url":"a"})
        b=scan.group_key({"title":"Cuộc thi Thiết kế Không gian sáng tạo 2026 với chủ đề Hà Nội – Đánh thức không gian đô thị","url":"b"})
        self.assertEqual(a,b)
    def test_dtu_duplicate_disaster_stories_grouped(self):
        one=scan.group_key({"title":"THÔNG TIN VỀ CUỘC THI THIẾT KẾ CÔNG TRÌNH VÀ GIẢI PHÁP PHÒNG CHỐNG THIÊN TAI","url":"a"})
        two=scan.group_key({"title":"Cuộc thi thiết kế công trình và giải pháp thích ứng, phòng, chống thiên tai tại Việt Nam","url":"b"})
        self.assertEqual(one,two)
    def test_aif_mirrored_by_university_not_facebook_scraping(self):
        # Facebook page is an official manual-review source; HAU mirrors announcements.
        self.assertTrue(any(x[1]=="https://archihau.edu.vn/" and x[2]=="archihau.edu.vn" for x in scan.SOURCES))
        self.assertFalse(any(x[2]=="facebook.com" for x in scan.SOURCES))
    def test_aif_2026_documented_as_tentative_history(self):
        from validate import load
        p=next(x for x in load("data/catalog.json")["items"] if x["id"]=="psp")
        self.assertEqual(p["historicalDeadline"]["date"],"2026-08-20")
        self.assertFalse(p["verified"])
        self.assertEqual(p["eligibilityClass"],"year3_eligible")
        self.assertEqual(p["monitoringSource"],"https://www.facebook.com/ArchitecturalInnovationFund")
    def test_dtu_coverage_present(self):
        self.assertTrue(any(x[2]=="kkientruc.duytan.edu.vn" and "cac-cuoc-thi-kien-truc-thiet-ke" in x[1] for x in scan.SOURCES))
    def test_domain_restriction(self):
        self.assertIsNone(scan.normalize("https://example.com/contest", "https://www.archdaily.com/student-competitions", "archdaily.com"))
    def test_reject_vietnamese_award_results(self):
        self.assertFalse(scan.accepted("Sinh viên HAU giành giải Nhất cuộc thi thiết kế kiến trúc 2026", "https://hau.edu.vn/tin/contest"))
        self.assertFalse(scan.accepted("Trường Đại học Kiến trúc dẫn đầu giải thưởng năm 2026", "https://hau.edu.vn/tin/awards"))
    def test_dtu_oak_moon_merged_into_curated_catalog(self):
        from validate import load
        catalog=load("data/catalog.json")["items"]
        self.assertTrue(scan.known_campaign("THE OAK MOON PAVILION 2027 – CUỘC THI THIẾT KẾ KIẾN TRÚC QUỐC TẾ", "https://kkientruc.duytan.edu.vn/cac-cuoc-thi-kien-truc-thiet-ke/test", catalog))
        item=next(x for x in catalog if x.get("id")=="buildner-oak-moon-2027")
        self.assertEqual(item["deadline"]["date"],"2027-03-01")
        self.assertEqual(item["deadline"]["isoUtc"],"2027-03-01T23:59:00Z")
        self.assertEqual(item["eligibilityClass"],"year3_eligible")
    def test_known_campaign_suppression(self):
        reviewed=[{"id":"archdaily-2027","edition":"2027"},{"id":"amp","verified":True}]
        self.assertTrue(scan.known_campaign("Open Call for ArchDaily Student Project Awards 2027","https://www.archdaily.com/123",reviewed))
        self.assertFalse(scan.known_campaign("Student Architecture Award 2027","https://example.org/student-award",reviewed))
    def test_campaign_key(self):
        self.assertEqual(scan.group_key({"title":"Xignux UDEM Design Competition","url":"a"}),"xignux-udem")
    def test_reject_campus_noise_and_results(self):
        for title in ("Cuộc thi tìm kiếm tài năng ca hát sinh viên Khoa Kiến trúc", "Sinh viên TDMU tranh tài tại Cuộc thi Nói tiếng Hàn năm 2026", "Quy hoạch cảnh quan – Giải Ba Giải thưởng Loa Thành 2026"):
            self.assertFalse(scan.accepted(title, "https://example.org/contest-2026"))
        self.assertFalse(scan.accepted("Giải thưởng Kiến trúc Quốc gia 2026", "https://example.org/category/cuoc-thi/giai-thuong"))
    def test_reviewed_mirror_and_extension(self):
        catalog=[{"id":"trinh-huu-ngoc-2026"},{"id":"lo-ngo-design-awards-2027"}]
        self.assertTrue(scan.known_campaign("Giải thưởng Thiết kế Nội thất Trịnh Hữu Ngọc 2026", "https://example.org/a",catalog))
        self.assertFalse(scan.known_campaign("Thông báo gia hạn Giải thưởng Thiết kế Nội thất Trịnh Hữu Ngọc 2026", "https://example.org/b",catalog))
        self.assertFalse(scan.known_campaign("Giải thưởng Thiết kế Nội thất Trịnh Hữu Ngọc 2027", "https://example.org/c",catalog))
    def test_strip_tracking_parameters(self):
        link=scan.normalize("/1180001/student-design-competition-2027?utm_source=ref", "https://www.archdaily.com/student-competitions", "archdaily.com")
        self.assertEqual(link, "https://www.archdaily.com/1180001/student-design-competition-2027")

if __name__=="__main__":
    unittest.main()

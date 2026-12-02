import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"scripts"))
from intelligence import extract, evidence_hash, allowed, targets, TextPage
class IntelligenceTests(unittest.TestCase):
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

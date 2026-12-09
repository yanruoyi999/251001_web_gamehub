import datetime as dt
import unittest
from unittest.mock import patch

from scripts.indexnow_release import capture, changed_urls, parse_sitemap, publish


ORIGIN = "https://www.lumagamehub.com"
OLD = "a" * 40
NEW = "b" * 40
DAY = dt.date(2026, 1, 5)


def entry(path, date=""):
    lastmod = f"<lastmod>{date}</lastmod>" if date else ""
    return f"<url><loc>{ORIGIN}{path}</loc>{lastmod}</url>"


def sitemap(*entries):
    return '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + "".join(entries) + "</urlset>"


class ReleaseIndexNowTest(unittest.TestCase):
    def test_only_new_locations_and_trustworthy_forward_updates(self):
        before = parse_sitemap(sitemap(
            entry("/en/updated", "2026-01-02T03:00:00.000Z"),
            entry("/en/older", "2026-01-03"),
            entry("/en/unchanged", "2026-01-02"),
            entry("/en/missing"),
            entry("/en/future", "2026-01-01"),
            entry("/en/removed"),
        ), DAY)
        after = parse_sitemap(sitemap(
            entry("/en/new"),
            entry("/en/updated", "2026-01-03"),
            entry("/en/older", "2026-01-02"),
            entry("/en/unchanged", "2026-01-02T00:00:00+00:00"),
            entry("/en/missing", "2026-01-04"),
            entry("/en/future", "2026-01-99"),
        ), DAY)
        self.assertEqual(changed_urls(before, after), [ORIGIN + "/en/new", ORIGIN + "/en/updated"])
        self.assertIsNone(parse_sitemap(sitemap(entry("/en/future", "2026-02-01")), DAY)[ORIGIN + "/en/future"])

    def test_invalid_sitemap_cannot_generate_candidates(self):
        for xml in (
            "<html>upstream error</html>",
            sitemap(),
            sitemap(entry("/en"))[:-5],
            sitemap("<url><loc>https://example.test/en</loc></url>"),
            sitemap(entry("/en", "2026-01-01"), entry("/en", "2026-01-02")),
        ):
            with self.subTest(xml=xml), self.assertRaises(ValueError):
                parse_sitemap(xml, DAY)

    @patch("scripts.indexnow_release.read_production")
    def test_snapshot_rejects_a_release_change_during_sitemap_read(self, read):
        read.side_effect = [OLD, sitemap(entry("/en")), NEW]
        with self.assertRaisesRegex(ValueError, "changed"):
            capture()

    @patch("scripts.indexnow_release.notify")
    @patch("scripts.indexnow_release.capture")
    def test_publish_waits_for_target_and_never_notifies_an_identical_or_rerun_release(self, read, notify):
        before = {"sha": OLD, "urls": {ORIGIN + "/en": None}}
        read.return_value = before
        with self.assertRaisesRegex(ValueError, "Expected production"):
            publish(before, NEW)
        current = {"sha": NEW, "urls": before["urls"]}
        read.return_value = current
        publish(before, NEW)
        publish(current, NEW)
        notify.assert_not_called()

    @patch("scripts.indexnow_release.notify")
    @patch("scripts.indexnow_release.capture")
    @patch("scripts.indexnow_release.read_production", return_value=NEW)
    def test_accepted_release_hands_over_exact_candidates_once(self, marker, read, notify):
        before = {"sha": OLD, "urls": {ORIGIN + "/en": None}}
        changed = ORIGIN + "/en/new"
        read.return_value = {"sha": NEW, "urls": {ORIGIN + "/en": None, changed: None}}
        publish(before, NEW)
        notify.assert_called_once_with([changed])


if __name__ == "__main__":
    unittest.main()

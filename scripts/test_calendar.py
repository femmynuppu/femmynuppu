"""Offline checks for the public profile. Fixtures contain no personal records."""
import json
import tempfile
import unittest
from datetime import date, timedelta
from pathlib import Path
from unittest.mock import patch
from xml.etree import ElementTree

from calendar_data import Calendar, snapshot
from activity import chart, render


class CalendarTests(unittest.TestCase):
    def setUp(self):
        self.days = [(date(2025, 1, 1) + timedelta(days=i), i % 4) for i in range(365)]
        self.total = sum(count for _, count in self.days)
        self.prior = [{"count": 1, "from": "2025-01-01", "through": "2025-11-30"}]
        self.now = "2025-12-31T20:55:00+00:00"

    def markup(self):
        body = f'<h2 id="js-contribution-activity-description">{self.total}\n contributions in the last year</h2>'
        for day, n in reversed(self.days):
            key = f"contribution-day-component-{day}"
            body += f'<td id="{key}" data-date="{day}"></td>'
            body += f'<tool-tip for="{key}">{n or "No"} contribution{"" if n == 1 else "s"} on a day.</tool-tip>'
        return body

    def test_calendar(self):
        parser = Calendar()
        parser.feed(self.markup())
        self.assertEqual(parser.days(), self.days)

    def test_reject_incomplete_calendar(self):
        self.days.pop()
        parser = Calendar()
        parser.feed(self.markup())
        with self.assertRaisesRegex(ValueError, "Incomplete"):
            parser.days()

    def test_reject_missing_activity(self):
        self.total += 5
        parser = Calendar()
        parser.feed(self.markup())
        with self.assertRaisesRegex(ValueError, "total"):
            parser.days()

    def test_invalid_private(self):
        with self.assertRaisesRegex(ValueError, "private"):
            snapshot("public", self.days, self.total + 1, self.prior)

    def test_snapshot(self):
        data = snapshot("public", self.days, 2, self.prior)
        self.assertEqual(data["active"], sum(bool(n) for _, n in self.days))
        self.assertEqual(set(data), {"schema", "login", "from", "through", "total", "active", "private",
                                     "counts", "prior"})
        with tempfile.TemporaryDirectory() as directory, patch("activity.fetch", return_value=(self.days, data, self.now)):
            folder = Path(directory)
            self.assertTrue(render(folder))
            manifest = folder / "activity.json"
            text = (folder / "activity.svg").read_text()
            ElementTree.fromstring(text)
            self.assertIn("2025-12-31 20:55 UTC", text)
            self.assertEqual(json.loads(manifest.read_text())["total"], self.total)
            data.pop("updated")
            self.assertFalse(render(folder, manifest))

    def test_no_contributions(self):
        text = chart([(day, 0) for day, _ in self.days], 0, 0, self.now)
        ElementTree.fromstring(text)
        self.assertIn("0 contributions", text)


if __name__ == "__main__":
    unittest.main()

"""Read only the counts displayed on the public GitHub profile and restricted totals."""
import json
import os
import re
import subprocess
from datetime import date, datetime, timedelta, timezone
from html.parser import HTMLParser
from urllib.parse import quote
from urllib.request import Request, urlopen


class Calendar(HTMLParser):
    def __init__(self):
        super().__init__()
        self.cells = {}
        self.tips = {}
        self.current = None
        self.heading = ""

    def handle_starttag(self, tag, attrs):
        values = dict(attrs)
        if tag == "td" and values.get("data-date"):
            self.cells[values["id"]] = date.fromisoformat(values["data-date"])
        if tag == "h2" and values.get("id") == "js-contribution-activity-description":
            self.current = ("heading", "")
        if tag == "tool-tip" and values.get("for", "").startswith("contribution-day-"):
            self.current = ("tip", values["for"])

    def handle_endtag(self, tag):
        if tag in ("tool-tip", "h2"):
            self.current = None

    def handle_data(self, text):
        if not self.current:
            return
        kind, key = self.current
        if kind == "heading":
            self.heading += text
        else:
            self.tips[key] = self.tips.get(key, "") + text

    def days(self):
        def count(text):
            match = re.match(r"\s*(No|[0-9,]+)\s+contributions?\b", text)
            if not match:
                raise ValueError("Unexpected GitHub calendar label")
            return 0 if match[1] == "No" else int(match[1].replace(",", ""))

        values = sorted((day, count(self.tips[key])) for key, day in self.cells.items())
        if not 365 <= len(values) <= 371 or any(
                b[0] - a[0] != timedelta(days=1) for a, b in zip(values, values[1:])):
            raise ValueError("Incomplete public contribution calendar")
        if sum(n for _, n in values) != count(self.heading):
            raise ValueError("GitHub total and daily contributions differ")
        return values


def calendar(owner):
    url = f"https://github.com/users/{quote(owner, safe='')}/contributions"
    request = Request(url, headers={"Accept-Language": "en-US", "User-Agent": "GitHubProfileCalendar/1.0"})
    parser = Calendar()
    with urlopen(request, timeout=25) as response:
        parser.feed(response.read().decode())
    parser.close()
    return parser.days()


def private_totals(owner, start, end):
    """Keep only anonymous aggregates, with rolling boundaries for delayed cron runs."""
    fields = []
    def append(key, first, last):
        fields.append(f'{key}: contributionsCollection(from:"{first}T00:00:00Z",'
                      f'to:"{last}T23:59:59Z") {{ restrictedContributionsCount }}')
    append("period", start, end)
    boundaries = {}
    for i in range(8):
        day = end + timedelta(days=i)
        last = day.replace(day=1) - timedelta(days=1)
        if last > end:
            break
        first = start + timedelta(days=i)
        # The worker chooses only an exact calendar boundary match.
        key = f"p{i}"
        boundaries[key] = (first.isoformat(), last.isoformat())
        append(key, first, last)
    query = "query($login:String!){ user(login:$login){" + " ".join(fields) + "} }"
    raw = subprocess.check_output(["gh", "api", "graphql", "-f", f"login={owner}", "-f", f"query={query}"],
                                  timeout=40)
    result = json.loads(raw)["data"]["user"]
    def value(key):
        n = result[key]["restrictedContributionsCount"]
        if type(n) is not int or n < 0:
            raise ValueError("Invalid anonymous contribution total")
        return n
    return value("period"), [{"from": a, "through": b, "count": value(key)}
                             for key, (a, b) in boundaries.items()]


def snapshot(owner, days, private, prior):
    total = sum(n for _, n in days)
    if not 0 <= private <= total or not prior or not 0 <= prior[0]["count"] <= private:
        raise ValueError("Inconsistent private totals. Keeping the previous chart.")
    return {"schema": 1, "login": owner, "from": days[0][0].isoformat(), "through": days[-1][0].isoformat(),
            "total": total, "active": sum(n > 0 for _, n in days), "private": private,
            "counts": [n for _, n in days], "prior": prior}


def fetch():
    owner = os.environ.get("GITHUB_REPOSITORY_OWNER", "femmynuppu")
    days = calendar(owner)
    now = datetime.now(timezone.utc)
    if abs((now.date() - days[-1][0]).days) > 1:
        raise ValueError("GitHub returned a stale calendar")
    private, prior = private_totals(owner, days[0][0], days[-1][0])
    return days, snapshot(owner, days, private, prior), now.replace(microsecond=0).isoformat()

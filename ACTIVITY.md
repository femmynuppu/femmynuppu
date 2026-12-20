# How the GitHub activity chart works

[Live chart](https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/) · [SVG](https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/activity.svg) · [JSON](https://femmynuppu-activity.enthusiasticounce32.chatgpt.site/activity.json) · [Saved chart](https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/activity.svg)

The public chart reads the same dates and daily counts that GitHub displays to a signed-out visitor. It checks the sum against GitHub’s heading and counts days with at least one contribution. The line shows the running total. The date range, total, active days and timestamp all come from the response.

The private figure counts contributions that GitHub displays anonymously. The [profile workflow](.github/workflows/snake.yml) queries the aggregate for the earlier months. The live service adds the current month’s anonymous count from the public timeline only when the date boundaries match. It has no GitHub token or access to private repositories.

The [calendar parser](scripts/calendar_data.py) and [chart generator](scripts/activity.py) keep a fallback on the `output` branch. The workflow checks every three hours and on manual dispatch. An unchanged scheduled check keeps the last published files. Scheduled runs can start late.

## Freshness

The live view requests an update on load, on **Refresh** and every minute while visible. GitHub’s own contribution index and image proxy can lag. A signed-in viewer may see a different date range near midnight. GitHub’s [contributions reference](https://docs.github.com/en/account-and-profile/reference/profile-contributions-reference) explains what it counts.

- `source` and `privateSource` indicate whether the calendar and private count came from GitHub or a saved snapshot.
- `checked` and `privateChecked` record the corresponding UTC times. A missing private count appears as `null` in JSON and **N/A** on screen.
- A failed fetch leaves a dated snapshot visible. If neither source validates, the JSON endpoint returns HTTP 503.

The chart endpoint accepts GET and HEAD for this fixed public account. It never receives visitor credentials. The optional animated calendar uses [Platane/snk](https://github.com/Platane/snk) and refreshes with the saved chart.

## Reproduce the checks

The [Worker source](live/index.mjs) implements the public page, SVG and JSON routes. Run `node --test live/index.test.mjs` for the live and fallback cases, and `python3 -B scripts/test_calendar.py` for calendar validation. Both test suites use local fixtures.

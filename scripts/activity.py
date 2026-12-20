"""Build a cumulative chart from the same calendar GitHub shows on the profile."""
import json
import os
from pathlib import Path
from calendar_data import fetch



def chart(days, total, restricted, timestamp):
    active = sum(1 for _, count in days if count)
    start, end = days[0][0], days[-1][0]
    window = f"{start:%d %b %Y} – {end:%d %b %Y}".upper()
    stats = [(43, total, "Contributions"), (430, restricted, "Private"), (768, active, "Active days")]
    stats_svg = "".join(f'<text x="{x}" y="120" class="number">{n:,}</text>'
                        f'<text x="{x}" y="155" class="label">{label}</text>'
                        for x, n, label in stats)
    path = "M44 304"
    grid, ticks = [], []
    running = 0
    for i, (day, count) in enumerate(days):
        x = round(44 + 1032 * (i + 1) / len(days), 1)
        if day.day == 1 and 83 < x < 1036:
            grid.append(f'<path d="M{x} 193V304"/>')
            if day.month % 2:
                ticks.append(f'<text x="{x}" y="341">{day:%b}</text>')
        if count:
            running += count
            y = round(304 - 111 * running / max(1, total), 1)
            path += f"H{x}V{y}"
    path += "H1076"
    tip = 193 if total else 304
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="370" viewBox="0 0 1120 370" role="img" aria-labelledby="t d">
<title id="t">GitHub contributions, {window}</title>
<desc id="d">{total} contributions, including {restricted} private, on {active} active days. The line shows the running total.</desc>
<defs>
  <linearGradient id="panel" x2="1" y2=".5"><stop stop-color="#091112"/><stop offset=".6" stop-color="#101416"/><stop offset="1" stop-color="#1f1713"/></linearGradient>
  <linearGradient id="signal"><stop stop-color="#51d9bf"/><stop offset=".55" stop-color="#86e7c9"/><stop offset=".92" stop-color="#ffb674"/></linearGradient>
  <linearGradient id="under" x2="0" y2="1"><stop stop-color="#59ecc7" stop-opacity=".26"/><stop offset="1" stop-color="#3acfac" stop-opacity=".02"/></linearGradient>
  <pattern id="lines" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M2 0V7" stroke="#090e11" stroke-opacity=".50" stroke-width="3"/></pattern>
</defs>
<style>
text{{font-family:ui-monospace,Menlo,Consolas,monospace;fill:#b3c3c3;font-size:20px}}
.label{{font:26px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;fill:#d6dfde}}
.number{{font:bold 60px -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;fill:#f6f2e9;letter-spacing:-2px}}
@media(prefers-reduced-motion:no-preference){{.trace{{stroke-dasharray:1150;animation:reveal 1.65s ease-out}}@keyframes reveal{{from{{stroke-dashoffset:1150}}to{{stroke-dashoffset:0}}}}}}
</style>
<rect width="1120" height="370" rx="18" fill="url(#panel)"/>
<circle cx="51" cy="40" r="7" fill="#ffae6d"/>
<text x="74" y="47" style="letter-spacing:1px">GITHUB  /  {timestamp[:10]} {timestamp[11:16]} UTC</text>
<text x="1076" y="47" text-anchor="end">{window}</text>
<path stroke="#344045" d="M379 78V158M718 78V158"/>
{stats_svg}
<g stroke="#303b3b" stroke-width="1">{''.join(grid)}<path d="M44 304H1076M44 248H1076M44 193H1076" stroke-dasharray="4 6"/></g>
<path d="{path}V304H44Z" fill="url(#under)"/>
<path d="{path}V304H44Z" fill="url(#lines)"/>
<path d="{path}" stroke="url(#signal)" stroke-linejoin="round" stroke-width="4" fill="none" class="trace"/>
<circle cx="1076" cy="{tip}" r="14" fill="#f5a766" opacity=".16"/>
<circle cx="1076" cy="{tip}" r="6" fill="#ffc48f"/>
<g text-anchor="middle">{''.join(ticks)}</g>
</svg>"""


def render(output, previous=None):
    days, data, timestamp = fetch()
    if previous and previous.is_file():
        old = json.loads(previous.read_text(encoding="utf-8"))
        old.pop("updated", None)
        if old == data:
            print("Public calendar unchanged. The previous chart remains current.")
            return False
    output.mkdir(exist_ok=True)
    data["updated"] = timestamp
    output.joinpath("activity.json").write_text(json.dumps(data, separators=(",", ":")) + "\n", encoding="utf-8")
    output.joinpath("activity.svg").write_text(chart(days, data["total"], data["private"], timestamp), encoding="utf-8")
    return True


if __name__ == "__main__":
    changed = render(Path("dist"), Path("previous.json"))
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as output:
            print("changed=" + str(changed).lower(), file=output)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as summary:
            print("## GitHub profile activity", file=summary)
            print("Validated the public calendar, its daily sum and anonymous contribution counts.", file=summary)
            print("Publishing the new chart." if changed else "The published data already matches GitHub.", file=summary)

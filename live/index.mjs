// Fixed public sources. No visitor-supplied URLs, credentials, repository names or writes.
const LOGIN = "femmynuppu";
const PROFILE = "https://github.com/" + LOGIN;
const PUBLIC_CALENDAR = PROFILE + "?action=show&controller=profiles&tab=contributions&user_id=" + LOGIN;
const COUNTS = "https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/activity.json";
const SNAPSHOT = PROFILE + "/actions/workflows/snake.yml";
const DAY = 86400000;
const validCount = n => Number.isSafeInteger(n) && n >= 0 && n < 1e8;
const iso = t => new Date(t).toISOString().slice(0, 10);
const dateOK = str => typeof str === "string" && /^\d{4}-\d\d-\d\d$/.test(str) &&
  Number.isFinite(Date.parse(str)) && iso(Date.parse(str)) === str;
const format = n => n.toLocaleString("en-US");
const label = s => new Date(s).toLocaleDateString("en-GB", { day:"numeric", month:"short", year:"numeric", timeZone:"UTC" });
const stamp = s => new Date(s).toISOString().slice(0,16).replace("T"," ") + " UTC";
const expect = (test, reason) => { if (!test) throw new Error(reason); };
const count = text => text === "No" ? 0 : Number(text.replaceAll(",", ""));
const sum = arr => arr.reduce((a,b)=>a+b,0);
const active = arr => arr.reduce((a,b)=>a+Number(b>0),0);

function totals(data) {
  expect(dateOK(data.from) && dateOK(data.through), "calendar dates");
  expect(Array.isArray(data.counts) && data.counts.length >= 365 && data.counts.length <= 371 &&
    data.counts.length === 1 + (Date.parse(data.through)-Date.parse(data.from))/DAY &&
    data.counts.every(validCount), "daily counts");
  expect(validCount(data.total) && data.total === sum(data.counts), "calendar total");
  const daily = data.counts.slice();
  return { from:data.from, through:data.through, total:data.total, active:active(daily), counts:daily };
}

function snapshot(data) {
  expect(data?.login === LOGIN && data.schema === 1 && Number.isFinite(Date.parse(data.updated)), "snapshot identity");
  const base = totals(data);
  expect(data.active === base.active && validCount(data.private) && data.private <= base.total, "snapshot counts");
  return { ...base, private:data.private, source:"snapshot", checked:new Date(data.updated).toISOString(),
    privateSource:"snapshot", privateChecked:new Date(data.updated).toISOString() };
}

// A public profile uses the viewer's time zone. The anonymous request here is UTC.
function readCalendar(html, now) {
  const header = html.match(/<h2[^>]*id="js-contribution-activity-description"[^>]*>\s*(No|[\d,]+)\s+contributions?\b/i);
  expect(header, "calendar heading");
  const days = new Map();
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]+"[^>]*>/g)) {
    const id = tag.match(/\bid="(contribution-day-[^"]+)"/)?.[1];
    const date = tag.match(/data-date="([^"]+)"/)?.[1];
    expect(id && dateOK(date) && !days.has(id), "incomplete calendar cell");
    days.set(id, date);
  }
  const sorted = new Map();
  for (const [, id, n] of html.matchAll(/<tool-tip\b[^>]*\bfor="(contribution-day-[^"]+)"[^>]*>\s*(No|[\d,]+)\s+contributions?\b/g)) {
    const d = days.get(id);
    expect(d && !sorted.has(d), "repeated calendar label");
    sorted.set(d,count(n));
  }
  expect(sorted.size === days.size, "missing calendar labels");
  const dates = [...sorted.keys()].sort();
  const current = totals({ from:dates[0], through:dates[dates.length-1], total:count(header[1]),
                           counts:dates.map(d=>sorted.get(d)) });
  expect(Math.abs(Date.parse(current.through)-Date.parse(iso(now))) <= DAY, "stale calendar");
  return current;
}

function restricted(html, current, prior) {
  // Only use the compressed history if both boundaries line up exactly.
  const month = current.through.slice(0,7) + "-01";
  const previousDay = iso(Date.parse(month)-DAY);
  const earlier = prior?.find?.(entry => entry.from === current.from && entry.through === previousDay);
  if (!earlier || !validCount(earlier.count)) return null;
  const timeline = html.split(/class="contribution-activity-listing\b/)[1];
  if (!timeline) return null;
  const title = new Date(month).toLocaleDateString("en-US", { month:"long", year:"numeric", timeZone:"UTC" });
  const words = timeline.replace(/<[^>]*>/g," ").replace(/\s+/g," ").trim();
  if (!words.slice(0,80).includes(title)) return null;
  const matches = [...words.matchAll(/([\d,]+) contributions? in (?:a )?private repositor(?:y|ies)\b/gi)];
  if (matches.length > 1 || (!matches.length && /\bprivate\b/i.test(words))) return null;
  const monthCount = matches.length ? count(matches[0][1]) : 0;
  const inMonth = sum(current.counts.slice(-Number(current.through.slice(8))));
  const n = earlier.count + monthCount;
  if (!validCount(n) || n > current.total || monthCount > inMonth) return null;
  return n;
}

async function source(url, getCalendar) {
  const ctrl = new AbortController();
  const timer = setTimeout(()=>ctrl.abort(), 8000);
  try {
    const headers = { "User-Agent": "femmynuppu-profile/1.0", "Accept-Language":"en-US" };
    if (getCalendar) {
      headers["X-Requested-With"] = "XMLHttpRequest";
      headers.Accept = "text/html";
    }
    // Cloudflare's Fetch implementation accepts manual or follow redirects.
    // The response must originate at the exact GitHub URL we requested.
    const response = await fetch(url, {headers, signal:ctrl.signal, redirect:"manual"});
    expect(response.ok, "upstream status " + response.status);
    const body = await response.text();
    expect(body.length < (getCalendar ? 2000000 : 50000), "upstream response too large");
    return getCalendar ? body : JSON.parse(body);
  } finally { clearTimeout(timer); }
}

function failureType(result) {
  if (result.status === "fulfilled") return "received";
  const text = String(result.reason?.message);
  const code = text.match(/^upstream status ([0-9]{3})$/);
  if (code) return "http-" + code[1];
  if (result.reason?.name === "AbortError") return "timeout";
  if (result.reason?.name === "SyntaxError") return "invalid-data";
  return "connection-error";
}

async function activity(now = new Date(), diagnostics = {}) {
  const [calendarResult, countsResult] = await Promise.allSettled([source(PUBLIC_CALENDAR,true), source(COUNTS,false)]);
  diagnostics.calendar = failureType(calendarResult);
  diagnostics.snapshot = failureType(countsResult);
  let fallback = null;
  try { fallback = snapshot(countsResult.value); }
  catch {
    if (diagnostics.snapshot === "received") diagnostics.snapshot = "invalid-counts";
    console.warn("Profile snapshot unavailable",diagnostics.snapshot);
  }
  try {
    expect(calendarResult.status === "fulfilled", "public calendar unavailable");
    const html = calendarResult.value;
    const current = readCalendar(html, now);
    const privateNow = restricted(html, current, fallback ? countsResult.value.prior : []);
    const samePeriod = fallback && fallback.from === current.from && fallback.through === current.through;
    const saved = samePeriod && fallback.private <= current.total ? fallback.private : null;
    const latest = privateNow !== null;
    return {...current, checked:now.toISOString(), source:"github",
      private:latest ? privateNow : saved,
      privateSource:latest ? "github" : saved === null ? "unavailable" : "snapshot",
      privateChecked:latest ? now.toISOString() : saved === null ? null : fallback.checked};
  } catch (e) {
    if (diagnostics.calendar === "received") diagnostics.calendar = "invalid-calendar";
    console.warn("Calendar fallback:",e.message.slice(0,90));
    return fallback;
  }
}

function line(counts, x0, y0, width, height) {
  let total = sum(counts), n = 0, points = "M"+x0+" "+y0;
  counts.forEach((value, i)=>{
    if (value) {
      n+=value;
      points+="H"+(x0+width*(i+1)/counts.length).toFixed(1)+"V"+(y0-n*height/total).toFixed(1);
    }
  });
  return points+"H"+(x0+width);
}

function graphic(data) {
  if (!data) return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 120"><rect width="1080" height="120" fill="#12191b"/><text x="36" y="73" font-family="sans-serif" font-size="30" fill="#fff">GitHub activity is unavailable. Open the public calendar.</text></svg>';
  const notice = (data.source === "github" ? "GITHUB" : "SAVED") + " / " + stamp(data.checked);
  const dates = label(data.from) + " to " + label(data.through);
  const path = line(data.counts,46,317,1028,103);
  const fields = [[46, format(data.total), "Contributions"],
    [456, data.private === null ? "N/A" : format(data.private), data.privateSource === "snapshot" ? "Private (saved)" : "Private"],
    [785, format(data.active), "Active days"]];
  const ticks = data.counts.map((_,i)=>{
    const date=new Date(Date.parse(data.from)+i*DAY);
    const x=46+1028*(i+1)/data.counts.length;
    if (date.getUTCDate()!==1 || date.getUTCMonth()%2 || x<78 || x>1046) return "";
    return '<path d="M'+x.toFixed(1)+' 214V317" stroke="#384242"/><text x="'+x.toFixed(1)+'" y="357" text-anchor="middle" font-size="21">'+date.toLocaleString("en-US",{month:"short",timeZone:"UTC"})+'</text>';
  }).join("");
  const summary = fields.map(f=>f[1]+" "+f[2].toLowerCase()).join(", ");
  return '<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="title desc" width="1120" height="390" viewBox="0 0 1120 390">'+
    '<title id="title">GitHub activity for femmynuppu</title><desc id="desc">'+summary+". "+dates+". "+notice+'</desc>'+
    '<defs><linearGradient id="copper"><stop stop-color="#78e5c5"/><stop offset=".72" stop-color="#78e5c5"/><stop offset="1" stop-color="#ffad74"/></linearGradient></defs>'+
    '<rect width="1120" height="390" rx="14" fill="#101819"/><g font-family="system-ui, sans-serif" fill="#c6d3d2">'+
    '<g font-size="21" font-family="ui-monospace, monospace"><text x="46" y="48" fill="#ffb987">'+notice+'</text><text x="1074" y="48" text-anchor="end">'+dates+'</text></g>'+
    '<path d="M404 82v95M739 82v95M46 317H1074M46 214H1074" stroke="#344341"/>'+ticks+
    fields.map(([x,num,title])=>'<text x="'+x+'" y="132" font-size="66" fill="#faf8f3" font-weight="650">'+num+'</text><text x="'+x+'" y="176" font-size="29">'+title+'</text>').join("")+
    '<path d="'+path+'V317H46Z" fill="#75e4c4" opacity=".10"/><path d="'+path+'" fill="none" stroke="url(#copper)" stroke-width="4" stroke-linejoin="round"/>'+
    '<circle cx="1074" cy="'+(data.total?214:317)+'" r="7" fill="#ffad74"/></g></svg>';
}

function page() {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>femmynuppu · GitHub activity</title>
<meta name="description" content="Daily GitHub contributions, active days and the anonymous private count for femmynuppu.">
<meta name="theme-color" content="#101819">
<link rel="icon" href="data:,">
<style>
:root { color-scheme: light dark; --bg:#101819; --fg:#f5f4ed; --sub:#bccac7; --line:#425655; --signal:#7ee5c7; --copper:#ffb480; --fill:#1a2828; font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif; background:var(--bg);color:var(--fg) }
@media(prefers-color-scheme:light){:root{--bg:#f7f8f3;--fg:#122323;--sub:#415554;--line:#9babaa;--signal:#006651;--copper:#924414;--fill:#e8eeeb}}
*{box-sizing:border-box}body{width:min(90%,1080px);margin:0 auto;line-height:1.55}h1,h2,p,dl,dd,figure{margin:0}a,button{display:inline-flex;align-items:center;color:inherit;min-width:44px;min-height:44px;cursor:pointer;font:inherit;transition:background .17s,color .17s,border-color .17s}
a{text-underline-offset:4px;text-decoration-color:var(--line)}a:hover,button:hover:enabled{color:var(--signal);border-color:currentColor}a:active,button:active:enabled{opacity:.75}a:focus-visible,button:focus-visible{outline:3px solid var(--copper);outline-offset:4px}
button{border:1px solid var(--line);border-radius:7px;padding:0 16px;background:transparent;justify-content:center;font-weight:550}button:disabled{cursor:wait;color:var(--sub)}
header,footer,.toolbar,.chart-head{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
header{padding:15px 0;border-bottom:1px solid var(--line)}
header a:first-child{font-size:1.25rem;font-weight:680;text-decoration:none;letter-spacing:-.04em}
.mark{width:34px;height:24px;color:var(--copper);margin-right:11px}
main{padding:clamp(42px,6vw,83px) 0 40px}
h1{font-size:clamp(2.7rem,7vw,5.7rem);line-height:1.04;letter-spacing:-.055em;font-weight:650}
#period{margin:17px 0 0;color:var(--sub);font-size:1.05rem;min-height:27px}
dl{display:grid;grid-template-columns:1.12fr 1fr 1fr;gap:14px 4%;margin:44px 0 48px;border-block:1px solid var(--line);padding:27px 0}
dl div+div{border-left:1px solid var(--line);padding-left:14%}
dt{font-size:1.05rem;color:var(--sub)}
dd{font-size:clamp(2.3rem,6vw,5.3rem);line-height:1.1;font-weight:580;letter-spacing:-.06em;font-variant-numeric:tabular-nums;margin-top:7px}
dl div:first-child dd{color:var(--signal)}
h2{font-size:clamp(1.35rem,3vw,1.8rem);letter-spacing:-.035em}
.chart-head p{font-size:.94rem;color:var(--sub)}
figure{margin:22px 0 17px}
#plot{width:100%;height:clamp(150px,20vw,236px);display:block;border-block:1px solid var(--line);color:var(--signal)}
#stroke{stroke:currentColor;stroke-linejoin:round;stroke-width:3;vector-effect:non-scaling-stroke}
#months{display:flex;justify-content:space-between;color:var(--sub);padding-top:8px;font-size:.875rem;min-height:30px}
#status,#privateNote{color:var(--sub);font-size:.975rem}
#status{min-height:25px}
#status[data-saved="true"]{color:var(--copper)}
#privateNote{margin:18px 0 0;max-width:75ch}
footer{border-top:1px solid var(--line);padding:14px 0 max(30px,env(safe-area-inset-bottom));font-size:.95rem;color:var(--sub)}
[hidden]{display:none!important}
@media(max-width:610px){
 header{gap:8px;font-size:.9375rem}header a:first-child{font-size:1.125rem}
 .mark{margin-right:7px;width:26px}main{padding:38px 0 25px}
 .toolbar{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:15px}
 .toolbar button{padding-inline:12px;font-size:.94rem}
 h1{font-size:clamp(2.1rem,7.7vw,3rem)}
 dl{margin:28px 0 32px;gap:12px 0;grid-template-columns:1.35fr 1fr 1.3fr;padding:24px 0}
 dl div+div{padding-left:13%}
 dt{font-size:.91rem}
 dd{font-size:clamp(1.9rem,8.8vw,2.95rem)}
 #period{font-size:1rem}
 .chart-head,footer{gap:4px 16px}
 #status{min-height:48px}
}
@media(max-width:370px){dt{font-size:.875rem}dl div+div{padding-left:9%}.toolbar{display:flex}#months{font-size:.8rem}header{font-size:.875rem}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>
<header><a href="https://github.com/femmynuppu"><svg class="mark" viewBox="0 0 37 24" role="presentation" aria-hidden="true"><path d="M2 21h9V13h12V4h12" stroke="currentColor" stroke-width="3" fill="none"/></svg>femmynuppu</a><a href="https://github.com/femmynuppu#js-contribution-activity-description">GitHub calendar</a></header>
<main>
<div class="toolbar"><h1>GitHub activity</h1><button id="refresh" disabled>Refresh</button></div>
<p id="period">Checking the public calendar…</p>
<div id="metrics" aria-busy="true">
<dl><div><dt>Contributions</dt><dd id="total">N/A</dd></div><div><dt>Private</dt><dd id="private">N/A</dd></div><div><dt>Active days</dt><dd id="active">N/A</dd></div></dl>
<div class="chart-head"><h2>Running total</h2><p id="recent"></p></div>
<figure>
<svg id="plot" role="img" aria-labelledby="axis" viewBox="0 0 1000 220" preserveAspectRatio="none">
<title id="axis">Cumulative GitHub contributions</title>
<path d="M0 73H1000M0 146H1000" stroke="var(--line)" stroke-dasharray="5 8" fill="none"/>
<path id="under" fill="currentColor" opacity=".09"/><path id="stroke" fill="none"/>
</svg>
<figcaption id="months"></figcaption>
</figure>
</div>
<p role="status" id="status">Loading contribution totals…</p>
<p id="privateNote">The private count uses the anonymous total that GitHub displays. No names of private repositories appear here.</p>
<noscript><a href="/activity.svg">Open the contribution chart</a></noscript>
</main>
<footer><a href="/activity.svg">Profile chart</a><a href="/activity.json">Contribution data</a><a href="https://github.com/femmynuppu/femmynuppu/actions/workflows/snake.yml">Saved updates</a></footer>
<script src="/activity.js"></script>
</body></html>`;
}

function browser() {
  const $ = id => document.getElementById(id);
  let lastAttempt=0;
  let pending=false;
  let last=null;
  const initialText=$("privateNote").textContent;
  function display(data) {
    $("period").textContent = label(data.from)+" to "+label(data.through)+" · UTC";
    for (const id of ["total","private","active"]) $(id).textContent=data[id] === null ? "N/A" : format(data[id]);
    const path=line(data.counts,0,216,1000,212);
    $("stroke").setAttribute("d",path);
    $("under").setAttribute("d",path+"V220H0Z");
    $("recent").textContent = format(sum(data.counts.slice(-30)))+" contributions in the last 30 days";
    $("axis").textContent = "Cumulative contributions from "+label(data.from)+" through "+label(data.through)+", ending at "+format(data.total);
    const labels=[];
    for (let i=0;i<5;i++) {
      const t=Date.parse(data.from) + DAY*Math.round(i*(data.counts.length-1)/4);
      const tick=document.createElement("span");
      tick.textContent=new Date(t).toLocaleDateString("en-GB",{month:"short",day:"numeric",timeZone:"UTC"});
      labels.push(tick);
    }
    $("months").replaceChildren(...labels);
    $("status").dataset.saved=String(data.source!=="github");
    const latest=data.source==="github" ? "Checked GitHub at " : "GitHub is unavailable. Showing the saved chart from ";
    $("status").textContent=(data.total===0?"No contributions in this period. ":"")+latest+stamp(data.checked)+".";
    if(data.privateSource==="snapshot") $("privateNote").textContent="GitHub last reported the anonymous private count at "+stamp(data.privateChecked)+".";
    else if(data.privateSource==="unavailable") $("privateNote").textContent="GitHub has no matching anonymous private count for this period.";
    else $("privateNote").textContent=initialText;
  }
  async function refresh() {
    if(pending)return;
    pending=true;
    lastAttempt=Date.now();
    $("refresh").disabled=true;
    $("metrics").setAttribute("aria-busy","true");
    $("status").textContent="Checking GitHub…";
    try {
      const response=await fetch("/activity.json",{cache:"no-store",credentials:"omit"});
      if(!response.ok)throw new Error();
      const data=await response.json();
      display(data);
      last=data;
    }catch{
      $("status").dataset.saved="true";
      if(last) $("status").textContent="Refresh failed. Showing values from "+stamp(last.checked)+". Try again later.";
      else {
        $("period").textContent="The public calendar is unavailable.";
        $("status").textContent="Could not load the counts. Select Refresh to try again.";
      }
    }finally{
      $("metrics").setAttribute("aria-busy","false");
      $("refresh").disabled=false;
      pending=false;
    }
  }
  $("refresh").addEventListener("click",refresh);
  const whenVisible=()=>{if(!document.hidden && Date.now()-lastAttempt>=60000) refresh();};
  document.addEventListener("visibilitychange",whenVisible);
  setInterval(whenVisible,60000);
  refresh();
}

function headers(type) {
  return {"Content-Type":type+"; charset=utf-8", "Cache-Control":"no-store, no-transform, max-age=0, must-revalidate",
          "X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer",
          "Content-Security-Policy":"default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'"};
}

const browserSource="const DAY=86400000,format="+format.toString()+",label="+label.toString()+",stamp="+stamp.toString()+
  ",sum="+sum.toString()+";\n"+line.toString()+"\n("+browser.toString()+")();";

export default {
  async fetch(request) {
    const path=new URL(request.url).pathname;
    const reply=(body,type,status=200)=>new Response(request.method==="HEAD"?null:body,{status,headers:headers(type)});
    if (!["GET","HEAD"].includes(request.method)) return reply("Read only.","text/plain",405);
    if (path==="/") return reply(page(),"text/html");
    if (path==="/activity.js") return reply(browserSource,"text/javascript");
    if (path!=="/activity.svg" && path!=="/activity.json") return reply("Not found.","text/plain",404);
    const upstream={};
    const data=await activity(new Date(),upstream);
    if (path==="/activity.svg") return reply(graphic(data),"image/svg+xml");
    return reply(JSON.stringify(data??{error:"Public calendar unavailable.",upstream}),"application/json",data?200:503);
  }
};

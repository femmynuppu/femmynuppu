import { test } from "node:test";
import assert from "node:assert/strict";
import worker from "./index.mjs";

const day=86400000;
const date=offset=>new Date(Date.now()+day*offset).toISOString().slice(0,10);
const counts=Array.from({length:365},(_,i)=>i===364?2:1);
const first=date(-364), last=date(0);
const prev=new Date(Date.parse(last.slice(0,7)+"-01")-day).toISOString().slice(0,10);
const calendar='<h2 id="js-contribution-activity-description">366 contributions in the last year</h2>'+
  counts.map((n,i)=>'<td id="contribution-day-'+i+'" data-date="'+date(i-364)+'"></td>'+
  '<tool-tip for="contribution-day-'+i+'">'+n+' contributions on a day</tool-tip>').join("")+
  '<div class="contribution-activity-listing x">'+new Date().toLocaleDateString('en-US',{timeZone:"UTC",month:"long",year:"numeric"})+
  ' <span>1 contribution in a private repository</span></div>';
const saved={login:"femmynuppu",schema:1,from:first,through:last,total:366,counts,active:365,private:12,
  prior:[{from:first,through:prev,count:12}],updated:new Date().toISOString()};
const request=(path="/activity.json",method="GET")=>worker.fetch(new Request("https://example.org"+path,{method}));
function sources(t,html=calendar,data=saved){
  t.mock.method(globalThis,'fetch',async(url,init)=>{
    assert(!init.headers.Authorization);
    if(url.startsWith("https://github.com/femmynuppu?")) return new Response(html);
    assert.equal(url,"https://raw.githubusercontent.com/femmynuppu/femmynuppu/output/activity.json");
    return Response.json(data);
  });
}
test("live calendar and anonymous current month",async t=>{
  sources(t);
  const response=await request("/activity.json?url=unused");
  const data=await response.json();
  assert.equal(data.total,366);assert.equal(data.active,365);assert.equal(data.private,13);
  assert.equal(data.source,"github");assert.equal(data.privateSource,"github");
  assert.match(response.headers.get("Cache-Control"),/no-store/);
  assert(!JSON.stringify(data).includes("prior"));
  const svg=await request("/activity.svg");
  assert.match(svg.headers.get("content-type"),/image\/svg/);
  assert.match(await svg.text(),/13 private/);
});
test("old range does not mix with this month",async t=>{
  sources(t,calendar,{...saved,prior:[]});
  const data=await (await request()).json();
  assert.equal(data.private,12);assert.equal(data.privateSource,"snapshot");
});
test("calendar error preserves a dated result",async t=>{
  sources(t,calendar.replace("366 contributions","555 contributions"));
  const data=await (await request()).json();
  assert.equal(data.source,"snapshot");assert.equal(data.checked,saved.updated);
});
test("no counts without a validated source",async t=>{
  sources(t,"bad",null);
  assert.equal((await request()).status,503);
  assert.match(await (await request("/activity.svg")).text(),/unavailable/);
});
test("missing aggregate leaves the private count unknown",async t=>{
  sources(t,calendar,null);
  const data=await (await request()).json();
  assert.equal(data.private,null);assert.equal(data.privateSource,"unavailable");
});
test("reject writes and unknown paths before reading any data",async t=>{
  const read=t.mock.method(globalThis,"fetch",async()=>assert.fail("No network expected"));
  assert.equal((await request("/activity.json","POST")).status,405);
  assert.equal((await request("/fake")).status,404);
  assert.equal(read.mock.callCount(),0);
});

"use strict";
const $=id=>document.getElementById(id);
if(localStorage.getItem("dg-theme")==="light")document.body.classList.add("light");
const tb=$("themeBtn");if(tb)tb.onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("dg-theme",document.body.classList.contains("light")?"light":"dark")};
const DAY=86400000;
function parse(v){if(!v)return null;const[y,m,d]=v.split("-").map(Number);const t=Date.UTC(y,m-1,d);const dt=new Date(t);return(dt.getUTCFullYear()===y&&dt.getUTCMonth()===m-1&&dt.getUTCDate()===d)?t:null}
function fmt(t){return new Date(t).toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"})}
function cards(el,items){el.innerHTML=items.map(i=>`<div class="card"><b>${i[0]}</b><span>${i[1]}</span></div>`).join("")}
function saveHist(txt){try{const h=JSON.parse(localStorage.getItem("dg-history")||"[]");h.unshift(new Date().toISOString()+" "+txt);localStorage.setItem("dg-history",JSON.stringify(h.slice(0,20)))}catch(e){}}
let lastText="";
if($("calcBtn")){
 const today=new Date();const iso=d=>d.toISOString().slice(0,10);
 $("startDate").value=iso(today);$("endDate").value=iso(new Date(today.getTime()+30*DAY));
 $("todayBtn").onclick=()=>$("startDate").value=iso(new Date());
 $("swapBtn").onclick=()=>{const a=$("startDate").value;$("startDate").value=$("endDate").value;$("endDate").value=a};
 $("resetBtn").onclick=()=>{$("results").innerHTML="";$("err").textContent=""};
 $("calcBtn").onclick=()=>{
  let s=parse($("startDate").value),e=parse($("endDate").value);
  if(s===null||e===null){$("err").textContent="Please enter two valid dates.";return}
  $("err").textContent="";let sign=1;if(e<s){[s,e]=[e,s];sign=-1}
  let days=Math.round((e-s)/DAY);if($("includeEnd").checked)days+=1;
  // years/months/days calendar stepping
  let cur=new Date(s),end=new Date(e),months=0;
  while(true){const n=new Date(Date.UTC(cur.getUTCFullYear(),cur.getUTCMonth()+1,cur.getUTCDate()));if(n>end)break;cur=n;months++}
  const remDays=Math.round((end-cur)/DAY);
  let weekdays=0,weekends=0;for(let t=s;t<e;t+=DAY){const d=new Date(t).getUTCDay();(d===0||d===6)?weekends++:weekdays++}
  if($("includeEnd").checked){const d=new Date(e).getUTCDay();(d===0||d===6)?weekends++:weekdays++}
  const items=[[days.toLocaleString(),"total calendar days"],[Math.floor(months/12)+"y "+(months%12)+"m "+remDays+"d","years, months, days"],
   [Math.floor(days/7)+"w "+(days%7)+"d","weeks and days"],[months,"total whole months"],[weekdays,"weekdays (Mon–Fri)"],
   [weekends,"weekend days"],[weekdays,"business days"],[(days*24).toLocaleString(),"total hours"],[(days*1440).toLocaleString(),"total minutes"]];
  cards($("results"),items);
  lastText=`DateGap: ${fmt(s)} to ${fmt(e)} = ${days} days (${Math.floor(months/12)} years, ${months%12} months, ${remDays} days), ${weekdays} business days.`;
  saveHist(lastText);
 };
 $("copyAll").onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(lastText);
 $("dlBtn").onclick=()=>{const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([lastText],{type:"text/plain"}));a.download="dategap-result.txt";a.click()};
}
if($("bCalc")){
 let holidays=new Set();
 $("addHol").onclick=()=>{const v=$("holDate").value;if(v&&!holidays.has(v)){holidays.add(v);const li=document.createElement("li");li.textContent=v+" ";const b=document.createElement("button");b.textContent="Remove";b.onclick=()=>{holidays.delete(v);li.remove()};li.appendChild(b);$("holList").appendChild(li)}};
 $("bReset").onclick=()=>{$("bResults").innerHTML="";holidays.clear();$("holList").innerHTML=""};
 $("bCalc").onclick=()=>{
  let s=parse($("bStart").value),e=parse($("bEnd").value);
  if(s===null||e===null){$("bErr").textContent="Please enter two valid dates.";return}
  if(e<s)[s,e]=[e,s];$("bErr").textContent="";
  const wk=new Set([...document.querySelectorAll(".wk:checked")].map(x=>+x.value));
  const last=$("bInclude").checked?e:e-DAY;let biz=0,total=0,hol=0;
  for(let t=s;t<=last;t+=DAY){total++;const iso=new Date(t).toISOString().slice(0,10);
   if(wk.has(new Date(t).getUTCDay()))continue;if(holidays.has(iso)){hol++;continue}biz++}
  cards($("bResults"),[[biz,"business / working days"],[total,"calendar days counted"],[total-biz-hol,"weekend days"],[hol,"holidays excluded"]]);
  saveHist(`Business days ${biz}`);
 };
}
if($("aCalc")){
 let res="";
 $("aStart").value=new Date().toISOString().slice(0,10);
 $("aReset").onclick=()=>{$("aResults").innerHTML="";$("aErr").textContent=""};
 $("aCalc").onclick=()=>{
  const s=parse($("aStart").value);if(s===null){$("aErr").textContent="Please enter a valid starting date.";return}
  $("aErr").textContent="";let d=new Date(s);
  const months=(+$("aYears").value||0)*12+(+$("aMonths").value||0);
  const day=d.getUTCDate();d=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+months,1));
  const lastDay=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0)).getUTCDate();
  d=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),Math.min(day,lastDay)));
  d=new Date(d.getTime()+((+$("aWeeks").value||0)*7+(+$("aDays").value||0))*DAY);
  res=fmt(d.getTime());
  cards($("aResults"),[[res,"resulting date"],[d.toISOString().slice(0,10),"ISO date"]]);
  saveHist("Date adder: "+res);
 };
 $("aCopy").onclick=()=>navigator.clipboard&&navigator.clipboard.writeText(res);
}

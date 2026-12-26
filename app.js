"use strict";
const $ = id => document.getElementById(id);
const S = LinksStore;
let data = {version:1,links:[]}, ready = false, mode = "all", selectedTag = "", search = "", privateToken = "", busy = false;
function el(tag, text, cls) { const e=document.createElement(tag); if (text !== undefined) e.textContent=text; if (cls) e.className=cls; return e; }
function status(id,text,error=false){ $(id).textContent=text; $(id).classList.toggle("error",error); }
function setData(next){data=S.validateData(next);ready=true;render();}
function select(modeValue,tag=""){mode=modeValue;selectedTag=tag;render();}
function render(){
  const links=data.links, counts=new Map();
  links.forEach(l=>(l.tags||[]).forEach(t=>{const key=t.toLowerCase();const item=counts.get(key)||{label:t,count:0};item.count++;counts.set(key,item);}));
  $("total").textContent=ready?links.length:"…"; $("allCount").textContent=links.length;
  $("untaggedCount").textContent=links.filter(l=>!l.tags?.length).length;
  $("allFilter").classList.toggle("active",mode==="all");$("untaggedFilter").classList.toggle("active",mode==="untagged");
  $("tags").replaceChildren();$("noTags").hidden=counts.size>0;
  [...counts.entries()].sort((a,b)=>a[1].label.localeCompare(b[1].label,"nl")).forEach(([key,entry])=>{
    const button=el("button",undefined,"filter"+(mode==="tag"&&selectedTag===key?" active":""));button.type="button";button.append(el("span",entry.label),el("span",entry.count));button.addEventListener("click",()=>select("tag",key));$("tags").append(button);
  });
  const words=search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const filtered=links.filter(l=>{
    if(mode==="untagged"&&l.tags?.length)return false;
    if(mode==="tag"&&!(l.tags||[]).some(t=>t.toLowerCase()===selectedTag))return false;
    const hay=[l.title,l.url,l.description,...(l.tags||[])].join(" ").toLowerCase();
    return words.every(w=>hay.includes(w));
  });
  const order=$("sort").value;
  filtered.sort((a,b)=>order==="az"?a.title.localeCompare(b.title,"nl"):order==="oldest"?a.createdAt.localeCompare(b.createdAt):b.createdAt.localeCompare(a.createdAt));
  $("resultsHeading").textContent=mode==="tag"?(counts.get(selectedTag)?.label||selectedTag):mode==="untagged"?"Zonder tags":"Alle links";
  $("count").textContent=ready?filtered.length+" "+(filtered.length===1?"link":"links"):"";
  $("cards").replaceChildren();$("empty").hidden=!ready||filtered.length!==0;
  $("emptyTitle").textContent=links.length?"Geen links gevonden":"Nog geen links";
  $("emptyCopy").textContent=links.length?"Probeer een andere zoekterm of filter.":"Sla een website op via de Chrome extensie of voeg handmatig een URL toe.";
  $("emptyAdd").hidden=links.length>0;
  for(const l of filtered){
    let u;try{u=new URL(S.normalizeURL(l.url));}catch{continue;}
    const card=el("article",undefined,"card"), top=el("div",undefined,"cardTop");
    let formatted="";const date=new Date(l.createdAt);if(!isNaN(date))formatted=date.toLocaleDateString("nl-NL",{day:"numeric",month:"long",year:"numeric"});
    top.append(el("span",u.hostname,"domain"),el("span",formatted,"date"));
    const h=el("h3"),a=el("a",l.title||u.hostname);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";h.append(a);
    card.append(top,h,el("p",u.href,"url"));
    if(l.description)card.append(el("p",l.description,"note"));
    const foot=el("div",undefined,"cardFoot"),chips=el("div",undefined,"chips");
    (l.tags||[]).forEach(t=>{const c=el("button",t,"chip");c.type="button";c.addEventListener("click",()=>select("tag",t.toLowerCase()));chips.append(c);});
    const edit=el("button","Bewerken","textButton");edit.type="button";edit.addEventListener("click",()=>openForm(l));foot.append(chips,edit);card.append(foot);$("cards").append(card);
  }
}
async function refresh(){ $("refresh").disabled=true;status("status","Links laden…");try{const result=await S.load(privateToken);setData(result.data);status("status","");}catch(e){try{const res=await fetch("data/links.json",{cache:"no-store"});if(!res.ok)throw Error();setData(await res.json());status("status","GitHub is niet direct bereikbaar. Je ziet de laatst gepubliceerde versie op GitHub Pages.");}catch{status("status",e.message||"Links konden niet worden geladen.",true);}}finally{$("refresh").disabled=false;} }
function openForm(l={}){ $("editId").value=l.id||"";$("url").value=l.url||"";$("title").value=l.title||"";$("tagInput").value=Array.isArray(l.tags)?l.tags.join(", "):"";$("description").value=l.description||"";$("token").value=privateToken;$("dialogTitle").textContent=l.id?"Link bewerken":"Link toevoegen";$("delete").hidden=!l.id;status("formStatus","");if(!$("dialog").open)$("dialog").showModal(); }
function lock(value){busy=value;for(const id of ["save","delete","closeDialog"])$(id).disabled=value;}
async function write(action){
  if(busy)return; const token=$("token").value.trim();const input={id:$("editId").value,url:$("url").value,title:$("title").value,tags:$("tagInput").value,description:$("description").value};
  lock(true);status("formStatus","Bezig met opslaan op GitHub…");
  try{const result=await S.mutate(token,action,input);privateToken=token;setData(result.data);if(result.duplicate){status("formStatus","Deze URL staat al in je verzameling.");return;}$("dialog").close();select("all");$("search").value="";search="";render();status("status",action==="delete"?"Link verwijderd.":"Link opgeslagen op GitHub.");}catch(e){status("formStatus",e.message||"Opslaan mislukt.",true);}finally{lock(false);}
}
$("linkForm").addEventListener("submit",e=>{e.preventDefault();write($("editId").value?"edit":"add");});
$("delete").addEventListener("click",()=>{if(confirm("Deze link uit de openbare lijst verwijderen? Oude versies blijven in de Git geschiedenis."))write("delete");});
$("closeDialog").addEventListener("click",()=>{if(!busy)$("dialog").close();});
$("dialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
$("dialog").addEventListener("close",()=>{$("token").value="";});
$("newLink").addEventListener("click",()=>openForm());$("emptyAdd").addEventListener("click",()=>openForm());
$("allFilter").addEventListener("click",()=>select("all"));$("untaggedFilter").addEventListener("click",()=>select("untagged"));
$("search").addEventListener("input",e=>{search=e.target.value;render();});$("sort").addEventListener("change",render);$("refresh").addEventListener("click",refresh);
$("export").addEventListener("click",()=>{if(!ready){status("status","Laad eerst de verzameling.",true);return;}const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:"application/json"}));const a=el("a");a.href=url;a.download="links.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
$("bookmarklet").href="javascript:(()=>{location.href="+JSON.stringify(S.SITE)+"+'#toevoegen?url='+encodeURIComponent(location.href)+'&title='+encodeURIComponent(document.title)})()";
$("bookmarklet").addEventListener("click",e=>{e.preventDefault();openForm();});
function shared(){const address=new URL(location.href), p=address.hash.startsWith("#toevoegen?")?new URLSearchParams(address.hash.slice(11)):address.searchParams;if(p.has("url")){openForm({url:p.get("url"),title:p.get("title")||"",description:p.get("description")||"",tags:S.cleanTags(p.get("tags"))});history.replaceState(null,"",address.pathname);}}
shared();window.addEventListener("hashchange",shared);refresh();

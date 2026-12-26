"use strict";
const $=id=>document.getElementById(id),S=LinksStore;
let overlay={version:2,links:[]},manifest=null,catalog=[],catalogReady=false,privateRows=[],scope="public",filter="all",selectedTag="",year="",search="",tagQuery="",tagLimit=35,page=1,pageCount=1,privateToken="",busy=false,generation=0,searchPromise=null,editRecord=null;
const chunks=new Map();
function el(tag,text,cls){const node=document.createElement(tag);if(text!==undefined)node.textContent=String(text);if(cls)node.className=cls;return node;}
function status(id,message,error=false){$(id).textContent=message;$(id).classList.toggle("error",error);}
const fmt=n=>new Intl.NumberFormat("nl-NL").format(n);
function validRecord(l){return l&&typeof l.id==="string"&&typeof l.url==="string"&&typeof l.title==="string"&&Array.isArray(l.tags)&&l.tags.every(t=>typeof t==="string")&&typeof l.description==="string";}
function recordMeta(l,canonical=true){return {id:l.id,title:l.title,createdAt:l.createdAt,tags:canonical?S.cleanTags(l.tags):l.tags,hasDescription:!!l.description?.trim(),record:l};}
function publicMeta(){
  const deleted=new Set(overlay.deleted||[]),mods=overlay.overrides||{};
  return [...overlay.links.map(l=>recordMeta(l)),...catalog.filter(r=>!deleted.has(r.id)).map(r=>mods[r.id]?{...r,title:mods[r.id].title,tags:S.cleanTags(mods[r.id].tags),hasDescription:!!mods[r.id].description?.trim(),changed:mods[r.id]}:r)];
}
function currentMeta(){return scope==="private"?privateRows.map(l=>recordMeta(l,false)):publicMeta();}
function getYear(r){return typeof r.createdAt==="string"?r.createdAt.slice(0,4):"";}
function dateText(value){if(!value)return "Onbekend";const d=new Date(value);return Number.isNaN(d.getTime())?"Onbekend":d.toLocaleDateString("nl-NL",{day:"numeric",month:"long",year:"numeric"});}
async function json(path){const res=await fetch(path,{cache:"no-cache"});if(!res.ok)throw Error("Kon "+path+" niet laden ("+res.status+").");return res.json();}
async function readBatches(paths,fn,parallel=4){
  const out=[];
  for(let i=0;i<paths.length;i+=parallel)out.push(...await Promise.all(paths.slice(i,i+parallel).map(fn)));
  return out;
}
async function loadCatalog(){
  if(catalogReady)return;
  manifest=await json("data/imports/manifest.json");
  const parts=await readBatches(manifest.catalogs,c=>json(c.path));
  catalog=parts.flatMap(p=>p.rows.map(([id,path,title,createdAt,tags,hasDescription])=>({id,path,title,createdAt,tags:S.cleanTags(tags),hasDescription})));
  if(catalog.length!==manifest.total||new Set(catalog.map(r=>r.id)).size!==catalog.length)throw Error("De Diigo catalogus is onvolledig.");
  catalogReady=true;
}
function getSearchIndex(){
  if(!searchPromise)searchPromise=readBatches(manifest.searches,c=>json(c.path)).then(parts=>{
    const m=new Map(parts.flatMap(p=>p.rows));if(m.size!==manifest.total)throw Error("De zoekindex is onvolledig.");return m;
  }).catch(e=>{searchPromise=null;throw e;});
  return searchPromise;
}
async function chunk(path){
  if(chunks.has(path)){const item=chunks.get(path);chunks.delete(path);chunks.set(path,item);return item;}
  const item=json(path).then(d=>new Map(S.validateData(d).links.map(l=>[l.id,l]))).catch(e=>{if(chunks.get(path)===item)chunks.delete(path);throw e;});
  chunks.set(path,item);while(chunks.size>4)chunks.delete(chunks.keys().next().value);return item;
}
async function fullRecord(meta){
  if(meta.record)return scope==='public'?{...meta.record,tags:S.cleanTags(meta.record.tags)}:meta.record;
  const record=(await chunk(meta.path)).get(meta.id);
  if(!record)throw Error("Een resultaat ontbreekt in het archief.");
  const result=meta.changed?{...record,...meta.changed}:record;return {...result,tags:S.cleanTags(result.tags)};
}
function nav(meta){
  const pub=publicMeta(),counts=new Map(),years=new Map();
  for(const r of meta){const y=getYear(r);if(y)years.set(y,(years.get(y)||0)+1);for(const t of new Set((r.tags||[]).map(t=>t.toLowerCase()))){const e=counts.get(t)||{text:r.tags.find(a=>a.toLowerCase()===t),count:0};e.count++;counts.set(t,e);}}
  $("total").textContent=catalogReady?fmt(pub.length):"…";$("allCount").textContent=catalogReady?fmt(pub.length):"…";$("privateCount").textContent=fmt(privateRows.length);
  $("untaggedCount").textContent=fmt(meta.filter(r=>!r.tags?.length).length);
  $("noDescriptionCount").textContent=fmt(meta.filter(r=>r.hasDescription===false).length);
  $("allFilter").classList.toggle("active",scope==="public"&&filter==="all");$("privateFilter").classList.toggle("active",scope==="private"&&filter==="all");$("untaggedFilter").classList.toggle("active",filter==="untagged");$("noDescriptionFilter").classList.toggle("active",filter==="noDescription");
  $("year").replaceChildren(el("option","Alle jaren"));$("year").firstChild.value="";
  for(const y of [...years.keys()].sort().reverse()){const opt=el("option",y+" ("+fmt(years.get(y))+")");opt.value=y;$("year").append(opt);}if(!years.has(year))year="";$("year").value=year;
  const match=[...counts].filter(([key])=>key.includes(tagQuery.toLowerCase().trim())).sort((a,b)=>b[1].count-a[1].count||a[1].text.localeCompare(b[1].text,"nl"));
  $("tags").replaceChildren();$("noTags").hidden=match.length>0;
  const shown=match.slice(0,tagLimit);
  if(selectedTag&&!shown.some(([k])=>k===selectedTag)&&counts.has(selectedTag)&&!tagQuery)shown.unshift([selectedTag,counts.get(selectedTag)]);
  for(const [key,val] of shown){const btn=el("button",undefined,"filter"+(filter==="tag"&&selectedTag===key?" active":""));btn.type="button";btn.append(el("span",val.text,"tagName"),el("span",fmt(val.count)));btn.addEventListener("click",()=>changeFilter("tag",key));$("tags").append(btn);}
  $("moreTags").hidden=match.length<=tagLimit;$("moreTags").textContent="Meer tags ("+fmt(match.length-tagLimit)+")";
}
function pageControls(n){
  pageCount=Math.max(1,Math.ceil(n/Number($("pageSize").value)));page=Math.max(1,Math.min(page,pageCount));
  for(const suffix of ["Top","Bottom"]){$("pageNav"+suffix).hidden=n===0;$("page"+suffix).textContent="Pagina "+fmt(page)+" van "+fmt(pageCount);$("prev"+suffix).disabled=page===1;$("next"+suffix).disabled=page===pageCount;}
}
function safeLink(value){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)&&!u.username&&!u.password?u:null;}catch{return null;}}
function makeCard(l){
  const u=safeLink(l.url),card=el("article",undefined,"card"),top=el("div",undefined,"cardTop");
  top.append(el("span",u?.hostname||"Oorspronkelijke URL","domain"),el("span",dateText(l.createdAt),"date"));card.append(top);
  const title=el("h3");if(u){const a=el("a",l.title||u.hostname);a.href=u.href;a.target="_blank";a.rel="noopener noreferrer";title.append(a);}else title.textContent=l.title||l.url;card.append(title,el("p",l.url,"url"));
  if(l.description){if(l.description.length<=220)card.append(el("p",l.description,"note"));else{card.append(el("p",l.description.slice(0,220)+"…","note"));const d=el("details");d.append(el("summary","Volledige omschrijving"),el("p",l.description));card.append(d);}}
  const foot=el("div",undefined,"cardFoot"),chips=el("div",undefined,"chips");
  for(const t of (l.tags||[]).slice(0,6)){const c=el("button",t,"chip");c.type="button";c.addEventListener("click",()=>changeFilter("tag",t.toLowerCase()));chips.append(c);}
  const edit=el("button","Bewerken","textButton");edit.type="button";edit.addEventListener("click",()=>openForm(l));foot.append(chips);if(scope==="public")foot.append(edit);card.append(foot);
  if(l.diigo||l.enrichment||l.tags.length>6){const d=el("details");d.append(el("summary","Gegevens"+(l.tags.length>6?" · alle tags":"")));if(l.diigo){
    d.append(el("p","Bron: Diigo, record "+l.diigo.sourceIndex),el("p","Oorspronkelijke opslagdatum: "+dateText(l.createdAt)),el("p","Laatst bezocht: "+dateText(l.lastVisitAt)),el("p","Oorspronkelijke zichtbaarheid: "+(l.diigo.private?"Privé":"Openbaar")));
    if(l.localReason)d.append(el("p","Afgeschermd: "+l.localReason));
    if(l.updatedAt)d.append(el("p","Gewijzigd: "+dateText(l.updatedAt)));
  }
  if(l.enrichment){
    const e=l.enrichment,labels={metadata:"Bron geopend",no_metadata:"Geen bruikbare omschrijving op de pagina",excluded:"Niet automatisch geopend (bijvoorbeeld een download of inlogadres)",title_mismatch:"Inhoud komt niet meer overeen met de oorspronkelijke link",unrelated_redirect:"Link verwijst naar andere inhoud",unrelated_content:"Website bevat inmiddels andere inhoud",other_language:"Geen Nederlandse of Engelse bronbeschrijving",fetch_error:"Pagina kon niet worden bereikt",non_html:"Geen leesbare webpagina"};
    if(e.checkedAt)d.append(el("p","Website gecontroleerd: "+dateText(e.checkedAt)+" · "+(labels[e.status]||(e.status?.startsWith("http_")?"HTTP "+e.status.slice(5):"Niet bereikbaar"))));
    if(e.descriptionSource)d.append(el("p","Omschrijving: "+e.descriptionSource.replace(/^Website: /,"")));
    if(e.tagSource)d.append(el("p",e.tagSource.startsWith("Website")?"Tags aangevuld op basis van de pagina en bestaande tags.":"Tags aangevuld op basis van oorspronkelijke gegevens en bestaande tags."));
  }
  if(l.tags.length)d.append(el("p","Tags: "+l.tags.join(", ")));if(l.diigo?.tagsRaw!==undefined)d.append(el("p","Oorspronkelijke tags: "+l.diigo.tagsRaw));card.append(d);}
  return card;
}
async function render(){
  const ticket=++generation,meta=currentMeta();nav(meta);
  const words=search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  $("resultsHeading").textContent=filter==="tag"?"Tag: "+(meta.flatMap(r=>r.tags).find(t=>t.toLowerCase()===selectedTag)||selectedTag):filter==="untagged"?"Zonder tags":filter==="noDescription"?"Zonder omschrijving":scope==="private"?"Afgeschermde links":"Alle openbare links";
  if(!catalogReady&&scope==="public")return;
  try{
    let searchIndex=null;
    if(words.length&&scope==="public"){status("status","Zoekindex raadplegen…");searchIndex=await getSearchIndex();}
    if(ticket!==generation)return;
    const rows=meta.filter(r=>{
      if(year&&getYear(r)!==year)return false;
      if(filter==="untagged"&&r.tags?.length)return false;
      if(filter==="noDescription"&&r.hasDescription!==false)return false;
      if(filter==="tag"&&!(r.tags||[]).some(t=>t.toLowerCase()===selectedTag))return false;
      if(!words.length)return true;
      const rec=r.record||r.changed,hay=rec?[r.title,rec.url,rec.description,...r.tags].join(" ").toLowerCase():searchIndex?.get(r.id)||"";
      return words.every(w=>hay.includes(w));
    });
    const ordering=$("sort").value;
    rows.sort((a,b)=>ordering==="az"?a.title.localeCompare(b.title,"nl"):ordering==="oldest"?String(a.createdAt||"").localeCompare(String(b.createdAt||"")):String(b.createdAt||"").localeCompare(String(a.createdAt||"")));
    pageControls(rows.length);const size=Number($("pageSize").value),results=rows.slice((page-1)*size,page*size);
    $("count").textContent=fmt(rows.length)+" "+(rows.length===1?"link":"links")+(year?" · "+year:"");
    $("cards").replaceChildren();$("empty").hidden=rows.length!==0;
    $("emptyTitle").textContent=scope==="private"&&!privateRows.length?"Geen privébestand geopend":"Geen links gevonden";
    $("emptyCopy").textContent=scope==="private"&&!privateRows.length?"Open het afgeschermde JSON bestand via het blok rechts.":"Probeer een andere zoekterm of filter.";
    $("emptyAdd").hidden=scope==="private"||meta.length>0;
    if(!results.length){status("status","");return;}
    status("status","Resultaten laden…");
    const full=await Promise.all(results.map(fullRecord));if(ticket!==generation)return;
    $("cards").replaceChildren(...full.map(makeCard));status("status","");
  }catch(e){if(ticket===generation)status("status",e.message||"Resultaten konden niet worden geladen.",true);}
}
function changeFilter(next,tag=""){filter=next;selectedTag=tag;page=1;render();}
function changeScope(next){scope=next;filter="all";selectedTag="";year="";tagQuery="";$("tagSearch").value="";tagLimit=35;page=1;render();}
async function refresh(){
  $("refresh").disabled=true;status("status","Verzameling laden…");
  try{
    await loadCatalog();
    try{overlay=(await S.load(privateToken)).data;}catch{overlay=S.validateData(await json("data/links.json"));}
    await render();
  }catch(e){status("status",e.message||"Verzameling kon niet worden geladen.",true);}finally{$("refresh").disabled=false;}
}
function openForm(l={}){editRecord=l.id?l:null;$("editId").value=l.id||"";$("url").value=l.url||"";$("title").value=l.title||"";$("tagInput").value=Array.isArray(l.tags)?l.tags.join(", "):"";$("description").value=l.description||"";$("token").value=privateToken;$("dialogTitle").textContent=l.id?"Link bewerken":"Link toevoegen";$("delete").hidden=!l.id;status("formStatus","");if(!$("dialog").open)$("dialog").showModal();}
function lock(b){busy=b;for(const id of ["save","delete","closeDialog"])$(id).disabled=b;}
async function write(action){
  if(busy)return;
  const token=$("token").value.trim(),input={id:$("editId").value,url:$("url").value,originalUrl:editRecord?.url,title:$("title").value,tags:$("tagInput").value,description:$("description").value};
  lock(true);status("formStatus","Bezig met opslaan op GitHub…");
  try{const r=await S.mutate(token,action,input);privateToken=token;overlay=r.data;if(r.duplicate){status("formStatus","Deze URL staat al in je verzameling.");return;}$("dialog").close();search="";$("search").value="";scope="public";filter="all";selectedTag="";year="";page=1;await render();status("status",action==="delete"?"Link verwijderd uit de weergave.":"Link opgeslagen op GitHub.");}catch(e){status("formStatus",e.message||"Opslaan mislukt.",true);}finally{lock(false);}
}
$("linkForm").addEventListener("submit",e=>{e.preventDefault();write($("editId").value?"edit":"add");});
$("delete").addEventListener("click",()=>{if(confirm("Deze link uit de openbare lijst verwijderen? Het oorspronkelijke archief en de Git geschiedenis blijven bestaan."))write("delete");});
$("closeDialog").addEventListener("click",()=>{if(!busy)$("dialog").close();});
$("dialog").addEventListener("cancel",e=>{if(busy)e.preventDefault();});
$("dialog").addEventListener("close",()=>{$("token").value="";editRecord=null;});
$("newLink").addEventListener("click",()=>openForm());$("emptyAdd").addEventListener("click",()=>openForm());
$("allFilter").addEventListener("click",()=>changeScope("public"));$("privateFilter").addEventListener("click",()=>changeScope("private"));$("untaggedFilter").addEventListener("click",()=>changeFilter("untagged"));$("noDescriptionFilter").addEventListener("click",()=>changeFilter("noDescription"));
$("year").addEventListener("change",e=>{year=e.target.value;page=1;render();});
$("tagSearch").addEventListener("input",e=>{tagQuery=e.target.value;tagLimit=35;nav(currentMeta());});
$("moreTags").addEventListener("click",()=>{tagLimit+=50;nav(currentMeta());});
let searchTimer;
$("search").addEventListener("input",e=>{search=e.target.value;page=1;clearTimeout(searchTimer);searchTimer=setTimeout(render,250);});
$("sort").addEventListener("change",()=>{page=1;render();});$("pageSize").addEventListener("change",()=>{page=1;render();});$("refresh").addEventListener("click",refresh);
for(const suffix of ["Top","Bottom"]){$("prev"+suffix).addEventListener("click",()=>{if(page>1){page--;render();$("hoofdinhoud").scrollIntoView();}});$("next"+suffix).addEventListener("click",()=>{if(page<pageCount){page++;render();$("hoofdinhoud").scrollIntoView();}});}
$("openPrivate").addEventListener("click",()=>$("privateFile").click());
$("privateFile").addEventListener("change",async e=>{
 const file=e.target.files?.[0];e.target.value="";if(!file)return;
 try{const d=JSON.parse(await file.text());if(!d.localOnly||!Array.isArray(d.links)||!d.links.every(validRecord))throw Error("Gebruik het afgeschermde JSON bestand dat bij de Diigo import hoort.");privateRows=d.links;$("forgetPrivate").hidden=false;status("privateStatus",fmt(privateRows.length)+" lokale links geopend.");changeScope("private");}catch(err){status("privateStatus",err.message,true);}
});
$("forgetPrivate").addEventListener("click",()=>{privateRows=[];$("forgetPrivate").hidden=true;status("privateStatus","Privébestand gesloten.");changeScope("public");});
$("export").addEventListener("click",async()=>{
  if(!catalogReady)return;
  $("export").disabled=true;status("status","Volledige openbare verzameling exporteren…");
  try{
    const rows=publicMeta(),out=[];
    for(let i=0;i<rows.length;i+=100)out.push(...await Promise.all(rows.slice(i,i+100).map(fullRecord)));
    const copy={version:2,links:out},url=URL.createObjectURL(new Blob([JSON.stringify(copy,null,2)],{type:"application/json"})),a=el("a");
    a.href=url;a.download="links-openbaar.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);status("status","");
  }catch(e){status("status",e.message,true);}finally{$("export").disabled=false;}
});
$("bookmarklet").href="javascript:(()=>{location.href="+JSON.stringify(S.SITE)+"+'#toevoegen?url='+encodeURIComponent(location.href)+'&title='+encodeURIComponent(document.title)})()";
$("bookmarklet").addEventListener("click",e=>{e.preventDefault();openForm();});
function shared(){const address=new URL(location.href),p=address.hash.startsWith("#toevoegen?")?new URLSearchParams(address.hash.slice(11)):address.searchParams;if(p.has("url")){openForm({url:p.get("url"),title:p.get("title")||"",description:p.get("description")||"",tags:S.cleanTags(p.get("tags"))});history.replaceState(null,"",address.pathname);}}
shared();window.addEventListener("hashchange",shared);refresh();

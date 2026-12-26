"use strict";
const fs=require("node:fs"),path=require("node:path"),assert=require("node:assert/strict");
const requests=[];
class Node {
 constructor(tag="div"){this.tagName=tag;this.children=[];this.classList={toggle(){}};this.listeners={};this.value="";this.hidden=false;this.disabled=false;this.open=false;this.textContent="";}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 get firstChild(){return this.children[0];}
 addEventListener(name,fn){this.listeners[name]=fn;}
 showModal(){this.open=true;}
 close(){this.open=false;}
 scrollIntoView(){}
 click(){if(this.listeners.click)return this.listeners.click({target:this,preventDefault(){}});}
}
const nodes={};const get=id=>nodes[id]??=new Node();
get("sort").value="recent";get("pageSize").value="24";
global.document={getElementById:get,createElement:t=>new Node(t)};
global.window={addEventListener(){}};
global.location={href:"https://allardstrijker.github.io/links/"};
global.history={replaceState(){}};
require("../store.js");const S=global.LinksStore;
global.fetch=async (url,options)=>{
 requests.push(String(url));
 if(String(url).startsWith(S.API))return Response.json({sha:"test",encoding:"base64",content:S.encode(JSON.stringify({version:1,links:[]}))});
 return new Response(fs.readFileSync(path.resolve(__dirname,"..",url)),{headers:{"Content-Type":"application/json"}});
};
const wait=async f=>{for(let i=0;i<200;i++){if(f())return;await new Promise(r=>setTimeout(r,25));}throw Error("Timeout: "+get("status").textContent);};
(async()=>{
 require("../app.js");
 await wait(()=>get("cards").children.length===24);
 assert.equal(get("total").textContent,"4.719");
 assert.equal(requests.filter(x=>/part-/.test(x)).length,1,"only visible shard at startup");
 assert.equal(requests.filter(x=>/search-/.test(x)).length,0,"no text index at startup");
 assert.equal(get("pageTop").textContent,"Pagina 1 van 197");
 get("nextTop").click();
 await wait(()=>get("pageTop").textContent==="Pagina 2 van 197"&&get("cards").children.length===24);
 assert.ok(requests.filter(x=>/part-/.test(x)).length<=2,"only relevant detail shards");
 get("search").value="bright.nl";get("search").listeners.input({target:get("search")});
 await wait(()=>requests.some(x=>/search-/.test(x))&&get("status").textContent===""&&get("count").textContent!=="4.719 links");
 assert.ok(requests.filter(x=>/search-/.test(x)).length>0);
 get("search").value="";get("search").listeners.input({target:get("search")});await wait(()=>get("count").textContent==="4.719 links");
 get("noDescriptionFilter").click();await wait(()=>get("count").textContent==="549 links");
 assert.equal(get("noDescriptionCount").textContent,"549");assert.equal(get("resultsHeading").textContent,"Zonder omschrijving");
 get("allFilter").click();await wait(()=>get("count").textContent==="4.719 links");
 const privateFile={localOnly:true,links:[{id:"private-test",url:"https://example.com/",title:"Afgeschermd testrecord",description:"Notitie",tags:["privé"],createdAt:"2026-01-01T00:00:00Z"}]};
 get("search").value="";get("search").listeners.input({target:get("search")});await wait(()=>get("count").textContent==="4.719 links");
 const before=requests.length;
 await get("privateFile").listeners.change({target:{files:[{text:async()=>JSON.stringify(privateFile)}],value:""}});
 await wait(()=>get("cards").children.length===1&&get("resultsHeading").textContent==="Afgeschermde links");
 assert.equal(requests.length,before,"private loading makes no fetch requests");
 assert.equal(get("privateCount").textContent,"1");
 get("forgetPrivate").click();await wait(()=>get("count").textContent==="4.719 links");
 console.log("Dynamisch laden, paginering, zoekindex op aanvraag en privébestand zonder netwerkverzoeken geslaagd.");
})().catch(err=>{console.error(err);process.exit(1);});

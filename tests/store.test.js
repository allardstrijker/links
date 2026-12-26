"use strict";
const assert=require("node:assert/strict");require("../store.js");const S=globalThis.LinksStore;
(async()=>{
assert.equal(S.normalizeURL("https://example.com"),"https://example.com/");
assert.throws(()=>S.normalizeURL("javascript:alert(1)"));
assert.throws(()=>S.normalizeURL("https://example.com/?access_token=secret"));
assert.throws(()=>S.normalizeURL("https://someone:password@example.com/"));
assert.deepEqual(S.cleanTags("AI, ai,  onderwijs; toetsing"),["AI","onderwijs","toetsing"]);
assert.equal(S.decode(S.encode("Nederlandse tekst 📚 é")),"Nederlandse tekst 📚 é");
let data={version:1,links:[]},sha="first",failOnce=true,writes=0;
global.fetch=async (url,options)=>{
assert.ok(url.startsWith(S.API));assert.equal(options.headers.Authorization,"Bearer test-token");
if(!options.method)return Response.json({sha,encoding:"base64",content:S.encode(JSON.stringify(data))});
assert.equal(options.method,"PUT");
const request=JSON.parse(options.body);assert.equal(request.sha,sha);
if(failOnce){failOnce=false;sha="concurrent";return new Response("",{status:409});}
data=JSON.parse(S.decode(request.content));sha="updated"+(++writes);return Response.json({ok:true});
};
const a=await S.mutate("test-token","add",{url:"https://example.com",title:"Test é",tags:"AI",description:"Notitie"});
assert.equal(a.data.links.length,1);assert.equal(a.item.title,"Test é");assert.equal(writes,1);
const dup=await S.mutate("test-token","add",{url:"https://example.com/"});
assert.equal(dup.duplicate,true);assert.equal(writes,1);
const e=await S.mutate("test-token","edit",{id:a.item.id,url:"https://example.com",title:"Nieuwe titel",tags:"AI, toetsing"});
assert.equal(e.item.title,"Nieuwe titel");assert.equal(e.data.links.length,1);
const d=await S.mutate("test-token","delete",{id:a.item.id});
assert.equal(d.data.links.length,0);assert.equal(writes,3);
await assert.rejects(()=>S.mutate("","add",{url:"https://example.com"}),/token/);
console.log("Alle opslagtests geslaagd.");
})().catch(err=>{console.error(err);process.exit(1);});

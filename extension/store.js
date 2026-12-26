(function (global) {
  "use strict";
  const REPO = "allardstrijker/links";
  const BRANCH = "main";
  const PATH = "data/links.json";
  const API = "https://api.github.com/repos/" + REPO + "/contents/" + PATH;
  const SITE = "https://allardstrijker.github.io/links/";
  const SENSITIVE = /^(?:access[_-]?token|id[_-]?token|refresh[_-]?token|token|key|api[_-]?key|secret|password|pwd|session(?:id)?|auth|signature|sig|code|credential|x-amz-.*)$/i;
  function normalizeURL(value) {
    let u;
    try { u = new URL(String(value).trim()); } catch { throw Error("Vul een volledige URL in, bijvoorbeeld https://www.saxion.nl."); }
    if (!["http:", "https:"].includes(u.protocol)) throw Error("Alleen http en https zijn toegestaan.");
    if (u.username || u.password || [...u.searchParams.keys()].some(k => SENSITIVE.test(k)) || /(?:access_token|id_token|refresh_token|password|api_key)=/i.test(u.hash)) throw Error("Deze URL bevat mogelijk een toegangscode. Verwijder die voordat je de link openbaar opslaat.");
    if (u.href.length > 4096) throw Error("De URL is te lang.");
    return u.href;
  }
  function cleanTags(value) {
    const list = Array.isArray(value) ? value : String(value || "").split(/[,;]+/);
    const result = [];
    for (const word of list) {
      const tag = String(word).trim().replace(/\s+/g, " ").slice(0, 60);
      if (tag && !result.some(s => s.toLowerCase() === tag.toLowerCase())) result.push(tag);
    }
    return result.slice(0, 20);
  }
  function normalize(input) {
    const url = normalizeURL(input.url);
    return {
      url,
      title: String(input.title || "").trim().slice(0, 300) || new URL(url).hostname,
      description: String(input.description || "").trim().slice(0, 4000),
      tags: cleanTags(input.tags)
    };
  }
  function encode(s) {
    const bytes = new TextEncoder().encode(s);
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192) binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    return btoa(binary);
  }
  function decode(s) {
    return new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,"")), c => c.charCodeAt(0)));
  }
  function headers(token) {
    const h = {Accept:"application/vnd.github+json","X-GitHub-Api-Version":"2022-11-28"};
    if (token) h.Authorization = "Bearer " + token.trim();
    return h;
  }
  async function responseError(res) {
    const descriptions = {401:"Het GitHub token is ongeldig of verlopen.",403:"GitHub weigert toegang of de verzoeklimiet is bereikt. Controleer de rechten en probeer later opnieuw.",404:"De opslag is niet bereikbaar. Controleer toegang tot allardstrijker/links.",409:"GitHub meldt een gelijktijdige wijziging. Probeer opnieuw.",422:"GitHub kon de wijziging niet verwerken."};
    const err = Error(descriptions[res.status] || "GitHub geeft fout " + res.status + ".");
    err.status = res.status;
    return err;
  }
  function validateData(data) {
    if (!data || !Array.isArray(data.links)) throw Error("Het opslagbestand heeft een onverwachte indeling.");
    return data;
  }
  async function load(token = "") {
    const res = await fetch(API + "?ref=" + BRANCH, {headers:headers(token),cache:"no-store"});
    if (!res.ok) throw await responseError(res);
    const body = await res.json();
    if (body.encoding !== "base64" || !body.content || !body.sha) throw Error("Het opslagbestand is te groot of niet leesbaar.");
    return {data:validateData(JSON.parse(decode(body.content))),sha:body.sha};
  }
  async function mutate(token, action, input) {
    if (!token || !token.trim()) throw Error("Vul eerst je GitHub token in.");
    const normalized = action === "delete" ? null : normalize(input);
    for (let attempt = 0; attempt < 3; attempt++) {
      const {data, sha} = await load(token);
      const links = data.links;
      let saved;
      if (action === "add") {
        const duplicate = links.find(l => l.url === normalized.url);
        if (duplicate) return {duplicate:true, item:duplicate, data};
        saved = {...normalized,id:crypto.randomUUID(),createdAt:new Date().toISOString()};
        links.unshift(saved);
      } else {
        const index = links.findIndex(l => l.id === input.id);
        if (index < 0) throw Error("Deze link bestaat niet meer. Vernieuw de lijst.");
        if (action === "edit") {
          if (links.some(l => l.id !== input.id && l.url === normalized.url)) throw Error("Deze URL is al opgeslagen.");
          saved = {...links[index],...normalized,updatedAt:new Date().toISOString()};
          links[index] = saved;
        } else if (action === "delete") {
          [saved] = links.splice(index, 1);
        } else throw Error("Onbekende actie.");
      }
      const raw = JSON.stringify(data,null,2) + "\n";
      if (new TextEncoder().encode(raw).length >= 900000) throw Error("De opslag nadert de limiet van deze versie. Exporteer of splits de verzameling.");
      const message = {add:"Link toevoegen",edit:"Link bewerken",delete:"Link verwijderen"}[action];
      const res = await fetch(API,{method:"PUT",headers:{...headers(token),"Content-Type":"application/json"},body:JSON.stringify({message,content:encode(raw),sha,branch:BRANCH})});
      if (res.ok) return {duplicate:false,item:saved,data};
      if (res.status === 409 && attempt < 2) continue;
      throw await responseError(res);
    }
  }
  global.LinksStore = {REPO,BRANCH,PATH,API,SITE,normalizeURL,cleanTags,normalize,encode,decode,load,mutate,validateData};
})(globalThis);

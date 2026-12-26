(function (global) {
  "use strict";
  const REPO = "allardstrijker/links";
  const BRANCH = "main";
  const PATH = "data/links.json";
  const CONTENTS = "https://api.github.com/repos/" + REPO + "/contents/";
  const API = CONTENTS + PATH;
  const INDEX = "data/imports/index.json";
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
  const TAG_ALIASES = {"#onderwijs2032":"Onderwijs2032","#owd11":"#OWD11","21ev":"21EV","21stcenturyskills":"21st century skills","21v":"21V","2f":"2F","3d":"3D","ai":"AI","ajax":"AJAX","apa":"APA","api":"API","app":"Apps","application":"Applications","ar":"AR","artificialintelligence":"Artificial intelligence","ascd":"ASCD","augmentedreality":"Augmented reality","avg":"AVG","bb":"BB","bett2017":"BETT2017","bigdata":"Big data","bo":"BO","book":"Books","bookmark":"Bookmarks","byod":"BYOD","caa":"CAA","cbt":"CBT","ccs":"CCS","ced":"CED","chat gpt":"ChatGPT","chatgpt":"ChatGPT","cidree":"CIDREE","clu":"CLU","cms":"CMS","cnri":"CNRI","competence":"Competencies","competences":"Competencies","competency":"Competencies","computationalthinking":"Computational thinking","computer":"Computers","cop":"COP","course":"Courses","cslkm":"CSLKM","css":"CSS","csta":"CSTA","ct":"CT","cto":"CTO","cve":"CVE","cvte":"CVTE","czp":"CZP","datascience":"Data science","dc":"DC","ddia":"DDIA","del.icio.us":"Delicious","didl":"DIDL","digcomp":"DigComp","digcompedu":"DigCompEdu","digeducomp":"DigCompEdu","digibord":"Digiborden","digicompedu":"DigCompEdu","digitale":"Digitaal","digitalegeletterdheid":"Digitale geletterdheid","digitalliteracy":"Digital literacy","diy":"DIY","dlwo":"DLWO","dms":"DMS","doi":"DOI","download":"Downloads","dtdl":"DTDL","dtt":"DTT","dublin core":"Dublin Core","dublincore":"Dublin Core","duo":"DUO","e learning":"E-learning","e-learn":"E-learning","eck":"ECK","educactional":"Educational","eeuwsetoekomst":"EeuwseToekomst","elearning":"E-learning","elo":"ELO","environment":"Environments","epd":"EPD","epss":"EPSS","eqf":"EQF","erk":"ERK","eu":"EU","examens":"Examen","formatief toetsen":"Formatieve toetsing","formatieve":"Formatief","formatievetoetsing":"Formatieve toetsing","formativeassessment":"Formative assessment","foss":"FOSS","gai":"GAI","game":"Games","geo":"GEO","gepersonaliseerdleren":"Gepersonaliseerd leren","github":"GitHub","gps":"GPS","gui":"GUI","gw":"GW","hbo":"HBO","hci":"HCI","highered":"Higher education","ho":"HO","hogeronderwijs":"Hoger onderwijs","hour of code":"Hour of Code","hourofcode":"Hour of Code","html":"HTML","html5":"HTML5","ia":"IA","ict":"ICT","ict bekwaamheid":"ICT-bekwaamheid","ict-bekwaamheid":"ICT-bekwaamheid","ictbekwaamheid":"ICT-bekwaamheid","ieee":"IEEE","iks":"IKS","image":"Images","ims":"IMS","informationliteracy":"Information literacy","innovaties":"Innovatie","ios":"IOS","iot":"IoT","ipad":"IPad","iphone":"IPhone","iso":"ISO","it":"IT","ivlp":"IVLP","ivlpnl":"IVLPNL","java script":"JavaScript","javascript":"JavaScript","jpeg":"JPEG","json":"JSON","json-ld":"JSON-LD","k12":"K-12","kader":"Kaders","kunstmatigeintelligentie":"Kunstmatige intelligentie","kwalificatie":"Kwalificaties","kwto":"KWTO","lcms":"LCMS","lct":"ICT","ld4p":"LD4P","learninganalytics":"Learning analytics","learningtheory":"Learning theory","leerlijn":"Leerlijnen","leerobject":"Leerobjecten","leeromgeving":"Leeromgevingen","lego":"LEGO","lesson":"Lessons","link":"Links","linkeddata":"Linked data","linkedin":"LinkedIn","lms":"LMS","lod":"LOD","lom":"LOM","loot":"LOOT","lre":"LRE","machinelearning":"Machine learning","map":"Maps","mashup":"Mashups","material":"Materials","mbo":"MBO","methode":"Methoden","methodes":"Methoden","mind map":"Mindmap","mind-map":"Mindmap","mindmapping":"Mindmap","mobiele":"Mobiel","mooc":"MOOC","moss":"MOSS","moss2007":"MOSS2007","mp3":"MP3","mp4":"MP4","msdn":"MSDN","mvt":"MVT","mysql":"MySQL","nen":"NEN","network":"Networks","nlqf":"NLQF","nwo":"NWO","oai":"OAI","oai-ore":"OAI-ORE","oai-pmh":"OAI-PMH","object":"Objects","obk":"OBK","ocw":"OCW","oeb":"OEB","oecd":"OECD","oep":"OEP","oer":"OER","onderwerp":"Onderwerpen","open ai":"OpenAI","open graph":"OpenGraph","openai":"OpenAI","opengraph":"OpenGraph","opensource":"Open source","opf":"OPF","oss":"OSS","ou":"OU","outlook express":"Outlook Express","outlookexpress":"Outlook Express","owl":"OWL","paas":"PAAS","pcm":"PCM","pda":"PDA","pdf":"PDF","peerfeedback":"Peer feedback","personalized learning":"Personalised learning","personalizedlearning":"Personalised learning","photo":"Photos","php":"PHP","pisa":"PISA","ple":"PLE","png":"PNG","po":"PO","ppc":"PPC","presentation":"Presentations","programing":"Programming","project":"Projects","psd":"PSD","publisher":"Publishers","qti":"QTI","rc":"RC","rdf":"RDF","repositories":"Repository","resource":"Resources","rfid":"RFID","rlo":"RLO","rna":"RNA","robot":"Robots","roc":"ROC","rog":"RoG","rss":"RSS","rti":"RTI","saml":"SAML","samr":"SAMR","school":"Schools","scorm":"SCORM","sdk":"SDK","second life":"Second Life","secondlife":"Second Life","seo":"SEO","service":"Services","share point":"SharePoint","sharepoint":"SharePoint","sis":"SIS","site":"Sites","slk":"SLK","slo":"SLO","so":"SO","soa":"SOA","sociale":"Sociaal","socialemedia":"Sociale media","socialmedia":"Social media","specification":"Specifications","sru":"SRU","sru-srw":"SRU-SRW","srw":"SRW","ss":"SS","sso":"SSO","standard":"Standards","stem":"STEM","surf":"SURF","svg":"SVG","system":"Systems","teacher":"Teachers","template":"Templates","test":"Tests","tool":"Tools","tpack":"TPACK","trend":"Trends","tutorial":"Tutorials","tv":"TV","twentdrone":"TwentDrone","ui":"UI","uitgever":"Uitgevers","uk":"UK","url":"URL","us":"US","usa":"USA","usb":"USB","utility":"Utilities","vaardighedenmediawijsheid":"VaardighedenMediawijsheid","vall-e":"VALL-E","vdex":"VDEX","video":"Videos","virtualreality":"Virtual reality","visualisations":"Visualisation","visualization":"Visualisation","visualizations":"Visualisation","vmbo":"VMBO","vo":"VO","vocabulaires":"Vocabulaire","vr":"VR","vve":"VVE","vwo":"VWO","w3c":"W3C","wai":"WAI","wcag":"WCAG","web2":"Web 2.0","web2.0":"Web 2.0","web20":"Web 2.0","web3.0":"Web 3.0","web30":"Web 3.0","webos":"WebOS","weekvandemediawijsheid":"WeekvandeMediawijsheid","wi-fi":"Wi-Fi","widget":"Widgets","wifi":"Wi-Fi","wvdm":"WvdM","xbrl":"XBRL","xcri":"XCRI","xhtml":"XHTML","xls":"XLS","xml":"XML","xr":"XR","xslt":"XSLT","youtube":"YouTube","zml":"ZML"};
  const TAG_COMPOUNDS = [["Computational","Thinking","Computational thinking"],["Digitaal","Geletterdheid","Digitale geletterdheid"],["Digital","Literacy","Digital literacy"],["Kunstmatige","Intelligentie","Kunstmatige intelligentie"],["Artificial","Intelligence","Artificial intelligence"],["Virtual","Reality","Virtual reality"],["Augmented","Reality","Augmented reality"],["Linked","Data","Linked data"],["Open","Source","Open source"],["Social","Media","Social media"],["Big","Data","Big data"],["Machine","Learning","Machine learning"],["Information","Literacy","Information literacy"],["Learning","Analytics","Learning analytics"],["Formative","Assessment","Formative assessment"],["Formatief","Toetsing","Formatieve toetsing"],["Formatief","Toetsen","Formatieve toetsing"],["Gepersonaliseerd","Leren","Gepersonaliseerd leren"],["Personalized","Learning","Personalised learning"],["Peer","Feedback","Peer feedback"],["Hoger","Onderwijs","Hoger onderwijs"],["Higher","Education","Higher education"],["Sociaal","Media","Sociale media"]];
  function cleanTags(value) {
    const list = Array.isArray(value) ? value : String(value || "").split(/[,;]+/);
    const result = [];
    for (const word of list) {
      const k = String(word).normalize("NFC").trim().replace(/\s+/g," ").replace(/[;:]+$/,"").toLowerCase();
      if (!k || k === "no_tag") continue;
      const tag = Object.hasOwn(TAG_ALIASES,k) ? TAG_ALIASES[k] : k[0].toUpperCase()+k.slice(1);
      if (!result.includes(tag)) result.push(tag);
    }
    const pairs = TAG_COMPOUNDS.filter(([a,b])=>result.includes(a)&&result.includes(b));
    const consumed = new Set(pairs.flatMap(([a,b])=>[a,b]));
    const out=[];
    for (const t of result) {
      for (const [a,b,c] of pairs) if ((t===a||t===b)&&!out.includes(c)) out.push(c);
      if (!consumed.has(t)&&!out.includes(t)) out.push(t);
    }
    return out;
  }
  function normalize(input) {
    const url = normalizeURL(input.url);
    return {
      url,
      title: String(input.title || "").trim() || new URL(url).hostname,
      description: String(input.description || "").trim(),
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
  async function readPath(path,token="",allowMissing=false) {
    const res = await fetch(CONTENTS + path + "?ref=" + BRANCH, {headers:headers(token),cache:"no-store"});
    if (allowMissing && res.status===404) return null;
    if (!res.ok) throw await responseError(res);
    const body = await res.json();
    if (body.encoding !== "base64" || !body.content || !body.sha) throw Error("Het opslagbestand is te groot of niet leesbaar.");
    return {data:JSON.parse(decode(body.content)),sha:body.sha};
  }
  async function load(token=""){const response=await readPath(PATH,token);validateData(response.data);return response;}
  async function loadIndex(token=""){const response=await readPath(INDEX,token,true);return response?.data||{urls:{}};}
  async function fingerprint(url){
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(url));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  function sameURL(a,b){try{return normalizeURL(a)===b;}catch{return false;}}
  async function mutate(token, action, input) {
    if (!token || !token.trim()) throw Error("Vul eerst je GitHub token in.");
    const normalized = action === "delete" ? null : normalize(input);
    const lookup=await loadIndex(token);
    const archiveId=Object.values(lookup.urls||{}).flat().includes(input.id);
    const hash=normalized?await fingerprint(normalized.url):"";
    for (let attempt = 0; attempt < 3; attempt++) {
      const {data, sha} = await load(token);
      const links = data.links;
      const overrides=data.overrides??={};
      const deleted=data.deleted??=[];
      let saved;
      if(normalized){
        const duplicate=links.find(l=>l.id!==input.id&&sameURL(l.url,normalized.url))||
          Object.entries(overrides).find(([id,l])=>id!==input.id&&!deleted.includes(id)&&sameURL(l.url,normalized.url))?.[1]||
          (lookup.urls?.[hash]||[]).find(id=>id!==input.id&&!deleted.includes(id)&&(!overrides[id]?.url||sameURL(overrides[id].url,normalized.url)));
        const unchanged=action==="edit"&&sameURL(input.originalUrl,normalized.url);
        if(duplicate&&!unchanged){
          if(action==="add")return {duplicate:true,data};
          throw Error("Deze URL is al opgeslagen.");
        }
      }
      if (action === "add") {
        saved = {...normalized,id:crypto.randomUUID(),createdAt:new Date().toISOString()};
        links.unshift(saved);
      } else if(archiveId) {
        if(deleted.includes(input.id))throw Error("Deze link is verwijderd.");
        if(action==="edit"){
          saved=overrides[input.id]={...normalized,updatedAt:new Date().toISOString()};
        }else if(action==="delete"){
          deleted.push(input.id);delete overrides[input.id];
        }else throw Error("Onbekende actie.");
      } else {
        const index = links.findIndex(l => l.id === input.id);
        if (index < 0) throw Error("Deze link bestaat niet meer. Vernieuw de lijst.");
        if (action === "edit") {
          saved = {...links[index],...normalized,updatedAt:new Date().toISOString()};
          links[index] = saved;
        } else if (action === "delete") {
          [saved] = links.splice(index, 1);
        } else throw Error("Onbekende actie.");
      }
      const raw = JSON.stringify(data,null,2) + "\n";
      if (new TextEncoder().encode(raw).length >= 900000) throw Error("De wijzigingsopslag nadert de limiet. Exporteer of splits de verzameling.");
      const message = {add:"Link toevoegen",edit:"Link bewerken",delete:"Link verwijderen"}[action];
      const res = await fetch(API,{method:"PUT",headers:{...headers(token),"Content-Type":"application/json"},body:JSON.stringify({message,content:encode(raw),sha,branch:BRANCH})});
      if (res.ok) return {duplicate:false,item:saved,data};
      if (res.status === 409 && attempt < 2) continue;
      throw await responseError(res);
    }
  }
  global.LinksStore = {REPO,BRANCH,PATH,API,SITE,normalizeURL,cleanTags,normalize,encode,decode,load,loadIndex,fingerprint,mutate,validateData};
})(globalThis);

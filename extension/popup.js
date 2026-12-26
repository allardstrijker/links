"use strict";
const $=id=>document.getElementById(id), S=LinksStore;
let token="";
function status(id,message,error=false){$(id).textContent=message;$(id).classList.toggle("error",error);}
(async()=>{
  try{
    await chrome.storage.local.setAccessLevel({accessLevel:"TRUSTED_CONTEXTS"});
    const state=await chrome.storage.local.get("githubToken");token=state.githubToken||"";$("settings").open=!token;
    if(!token)status("status","Configureer eerst je GitHub token.");
    const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
    if(tab?.url&&/^https?:\/\//i.test(tab.url)){$("url").value=tab.url;$("title").value=tab.title||"";}else status("status","Open een gewone webpagina of vul zelf een URL in.");
  }catch{status("status","Chrome kon je instellingen niet laden.",true);}
})();
$("saveToken").addEventListener("click",async()=>{
  const candidate=$("token").value.trim();if(!candidate){status("settingsStatus","Vul een token in.",true);return;}
  $("saveToken").disabled=true;status("settingsStatus","Toegang controleren…");
  try{
    await S.load(candidate);await chrome.storage.local.set({githubToken:candidate});token=candidate;$("token").value="";status("settingsStatus","Token lokaal opgeslagen. Schrijfrechten worden bij het opslaan gecontroleerd.");status("status","");$("settings").open=false;
  }catch(e){status("settingsStatus",e.message,true);}finally{$("saveToken").disabled=false;}
});
$("forget").addEventListener("click",async()=>{if(!confirm("Het lokaal bewaarde token wissen?"))return;await chrome.storage.local.remove("githubToken");token="";$("token").value="";status("settingsStatus","Token gewist.");});
$("form").addEventListener("submit",async e=>{
  e.preventDefault();if(!token){$("settings").open=true;status("status","Configureer eerst je GitHub token.",true);return;}
  $("submit").disabled=true;status("status","Opslaan…");
  try{
    const result=await S.mutate(token,"add",{url:$("url").value,title:$("title").value,tags:$("tags").value,description:$("description").value});
    status("status",result.duplicate?"Deze URL staat al in je verzameling.":"Link opgeslagen op GitHub.");
  }catch(e){status("status",e.message||"Opslaan mislukt.",true);}finally{$("submit").disabled=false;}
});

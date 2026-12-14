const $=id=>document.getElementById(id);
let selection=null;
const status=msg=>{$("status").textContent=msg};
const run=(id,fn)=>$(id).addEventListener("click",async()=>{const b=$(id);b.disabled=true;try{await fn()}catch(e){status(e.message||"Falha inesperada")}finally{b.disabled=false}});
function origin(value){
  const u=new URL(value);
  if(u.protocol!=="https:"||!u.hostname.endsWith(".vercel.app")||u.username||u.password||u.port)throw Error("Use a URL HTTPS do seu projeto .vercel.app");
  return u.origin;
}
async function current(){
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  const u=new URL(tab?.url||"about:blank");
  if(u.origin!=="https://app.wehelpsoftware.com"||!u.pathname.endsWith("/responses")||!u.searchParams.get("id"))throw Error("Selecione um feedback em Pesquisas > Respostas na WeHelp.");
  return {tab,id:u.searchParams.get("id")};
}
async function init(){
  const {backend}=await chrome.storage.local.get("backend");
  const {token}=await chrome.storage.session.get("token");
  $("url").value=backend||"";$("token").value=token||"";
}
init().catch(()=>status("Não foi possível carregar configurações"));
run("save",async()=>{
  const backend=origin($("url").value),token=$("token").value.trim();
  if(token.length<32)throw Error("Informe o token de acesso configurado na Vercel");
  if(!await chrome.permissions.request({origins:[backend+"/*"]}))throw Error("Permissão de conexão não concedida");
  await chrome.storage.local.set({backend});await chrome.storage.session.set({token});
  status("Configuração salva; a conexão será testada na geração.");
});
run("read",async()=>{
  selection=null;$("draft").value="";$("review").checked=false;
  const {tab,id}=await current();
  const [{result}]=await chrome.scripting.executeScript({target:{tabId:tab.id},func:()=>{
    const lines=document.body.innerText.split(/\n/).map(s=>s.trim()).filter(Boolean);
    const marker=lines.lastIndexOf("Pontos de contato");
    if(marker<0)throw Error("Painel de avaliação não identificado");
    const before=lines.slice(Math.max(0,marker-18),marker);
    const badge=before.findLastIndex(x=>/^\d{1,2}\s*-\s*(Promotor|Passivo|Detrator)$/i.test(x));
    const unit=before.findLastIndex(x=>/26FIT\s*-/i.test(x));
    const stop=lines.indexOf("Problemas",marker);
    const ratings=lines.slice(marker+1,stop>marker?stop:marker+18).join("\n");
    const comment=lines.findIndex(x=>/Comentário\s*-\s*Externo/i.test(x));
    return {name:unit>0?before[unit-1].split(/\s+/)[0]:"",score:badge>=0?before[badge].match(/^\d+/)[0]:"",ratings,feedback:comment>0?lines[comment-1]:""};
  }});
  selection={tabId:tab.id,id};
  for(const k of ["name","score","ratings","feedback"])$(k).value=result[k]||"";
  status("Leitura preliminar. Confira todos os campos com a tela antes de gerar.");
});
for(const k of ["name","score","ratings","feedback"])$(k).addEventListener("input",()=>{$("review").checked=false;$("draft").value=""});
run("generate",async()=>{
  if(!$("review").checked)throw Error("Confirme a revisão dos dados.");
  const {backend}=await chrome.storage.local.get("backend");const {token}=await chrome.storage.session.get("token");
  if(!backend||!token)throw Error("Configure a conexão primeiro.");
  if($("score").value==="")throw Error("Informe a nota NPS.");
  const resp=await fetch(origin(backend)+"/api/draft",{method:"POST",headers:{"Content-Type":"application/json","Authorization":"Bearer "+token},body:JSON.stringify({score:$("score").value,feedback:$("feedback").value,ratings:$("ratings").value})});
  const data=await resp.json();if(!resp.ok)throw Error(data.error||"Falha na IA.");
  const first=$("name").value.trim().split(/\s+/)[0];
  $("draft").value="Olá"+(first?", "+first:"")+"! Tudo bem?\n\nAqui é o Alisson, coordenador da 26Fit Santa Cruz do Sul.\n\n"+data.draft+"\n\nAtenciosamente,\nAlisson Mees\nCoordenador | 26Fit Santa Cruz do Sul";
  status("Rascunho gerado. Revise antes de usar.");
});
run("copy",async()=>{if(!$("draft").value.trim())throw Error("Nenhum rascunho");await navigator.clipboard.writeText($("draft").value);status("Copiado. Envie somente após revisar.")});
run("fill",async()=>{
  if(!$("draft").value.trim()||!selection)throw Error("Leia o aluno e gere ou escreva um rascunho primeiro.");
  const {tab,id}=await current();
  if(id!==selection.id||tab.id!==selection.tabId)throw Error("O aluno selecionado mudou. Leia novamente.");
  const [{result}]=await chrome.scripting.executeScript({target:{tabId:tab.id},args:[id,$("draft").value],func:(expected,text)=>{
    if(new URL(location.href).searchParams.get("id")!==expected)return "Aluno mudou.";
    const editors=[...document.querySelectorAll('textarea,[contenteditable="true"]')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility==="visible"&&!e.disabled&&!e.readOnly);
    if(editors.length!==1)return "Editor não identificado de forma única. Use Copiar.";
    const e=editors[0];
    if((e.value??e.innerText).trim())return "Campo já contém texto. Use Copiar.";
    if(e.tagName==="TEXTAREA")Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,"value").set.call(e,text);else e.textContent=text;
    e.dispatchEvent(new InputEvent("input",{bubbles:true,inputType:"insertText",data:text}));
    e.dispatchEvent(new Event("change",{bubbles:true}));
    return "Campo preenchido. Confira aluno, canal e texto antes de enviar.";
  }});
  status(result);
});

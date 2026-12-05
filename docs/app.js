const INCOME = [
  ["Contributie",445],["Stipe",300],["Donaasjes",140],["Rabo Clubsupport",500]
];
const EXPENSES = [
  ["Bankkosten",185,"Algemeen"],["Federatie ôfdracht",28,"Algemeen"],["Administratie",100,"Algemeen"],["Webside",63.97,"Algemeen"],
  ["Aktiviteiten",200,"Activiteiten"],["Lustrum 95 jier",200,"Activiteiten"],
  ["ALG",50,"Bestjoerskosten"],["Overig",10,"Bestjoerskosten"],
  ["OWee 2027",120,"Overig"],["Dies",20,"Overig"],["Nijjierssit",50,"Overig"],
  ["Unfoarsjoen",50,"Overig"],["Spaarrekening",308.03,"Overig"]
];
const euro = n => new Intl.NumberFormat("nl-NL",{style:"currency",currency:"EUR"}).format(Number(n)||0);
const today = () => new Date().toISOString().slice(0,10);
let state = { expenses: [], budget: EXPENSES.map(([name,amount,group])=>({name,amount,group})), income: INCOME.map(([name,amount])=>({name,amount})), receipts:{} };
let selectedExpense = null;
const $ = id => document.getElementById(id);
function load(){try{const saved=localStorage.getItem("aldgillisFinance_v1");if(saved){const parsed=JSON.parse(saved);state={...state,...parsed};}}catch(e){console.warn("Kon lokale gegevens niet lezen",e)}}
function save(){localStorage.setItem("aldgillisFinance_v1",JSON.stringify(state));}
function sum(xs){return xs.reduce((a,b)=>a+(Number(b)||0),0)}
function spentFor(name){return sum(state.expenses.filter(x=>x.category===name).map(x=>x.amount))}
function budgetTotal(){return sum(state.budget.map(x=>x.amount))}
function render(){
  const spent=sum(state.expenses.map(x=>x.amount));
  const open=sum(state.expenses.filter(x=>x.payer==="member"&&!x.reimbursed).map(x=>x.amount));
  $("totalBudget").textContent=euro(budgetTotal());$("totalSpent").textContent=euro(spent);
  $("remaining").textContent=euro(budgetTotal()-spent);$("toReimburse").textContent=euro(open);
  $("spentSub").textContent=`${state.expenses.length} geregistreerde uitgave${state.expenses.length===1?"":"n"}`;
  $("categoryProgress").innerHTML=state.budget.map(b=>{const actual=spentFor(b.name),pct=b.amount?Math.min(100,actual/b.amount*100):0;return `<div class="progress-row"><div class="progress-label"><span>${esc(b.name)}</span><strong>${euro(actual)} / ${euro(b.amount)}</strong></div><div class="track"><div class="bar ${actual>b.amount?"over":""}" style="width:${pct}%"></div></div></div>`}).join("");
  $("category").innerHTML=state.budget.map(b=>`<option value="${escAttr(b.name)}">${esc(b.name)}</option>`).join("");
  $("transactionFilter").innerHTML='<option value="">Alle categorieën</option>'+state.budget.map(b=>`<option value="${escAttr(b.name)}">${esc(b.name)}</option>`).join("");
  $("incomeList").innerHTML=state.income.map(x=>`<div class="budget-item"><span>${esc(x.name)}</span><strong>${euro(x.amount)}</strong></div>`).join("");
  $("budgetList").innerHTML=state.budget.map(x=>`<div class="budget-item"><span>${esc(x.name)}</span><strong>${euro(x.amount)}</strong></div>`).join("");
  $("incomeTotal").textContent=euro(sum(state.income.map(x=>x.amount)));$("expenseTotal").textContent=euro(budgetTotal());
  renderTransactions();
}
function renderTransactions(){
  const q=$("transactionSearch").value.toLowerCase(),f=$("transactionFilter").value;
  const items=[...state.expenses].sort((a,b)=>b.date.localeCompare(a.date)).filter(x=>(!f||x.category===f)&&(!q||(x.description+" "+(x.member||"")).toLowerCase().includes(q)));
  $("transactionList").innerHTML=items.map(x=>`<article class="transaction" data-id="${x.id}"><div class="transaction-icon">€</div><div class="transaction-main"><strong>${esc(x.description)}</strong><small>${esc(x.category)} · ${formatDate(x.date)}</small><span class="status ${x.payer==="bank"||x.reimbursed?"paid":""}">${x.payer==="bank"?"Betaald via bank":x.reimbursed?"Voorgeschoten · terugbetaald":"Voorgeschoten · open"}</span></div><div class="transaction-amount">${euro(x.amount)}</div></article>`).join("");
  $("emptyTransactions").classList.toggle("hidden",items.length>0);
  document.querySelectorAll(".transaction").forEach(el=>el.addEventListener("click",()=>showDetail(el.dataset.id)));
}
function formatDate(s){if(!s)return "";return new Date(s+"T12:00:00").toLocaleDateString("nl-NL",{day:"numeric",month:"short",year:"numeric"})}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function escAttr(s){return esc(s)}
function go(page){document.querySelectorAll(".page").forEach(x=>x.classList.toggle("active",x.id===page));document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x.dataset.page===page));if(page==="add"){$("date").value=today();$("formMessage").textContent=""}window.scrollTo(0,0)}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
document.querySelectorAll('input[name="payer"]').forEach(r=>r.addEventListener("change",()=>{$("memberFields").classList.toggle("hidden",document.querySelector('input[name="payer"]:checked').value!=="member")}));
$("date").value=today();
$("expenseForm").addEventListener("submit",async e=>{
  e.preventDefault();
  // Gebruik de gemaakte camerafoto als die is gekozen; anders het geselecteerde bestand.
  const file=$("receiptCamera").files[0] || $("receipt").files[0];let receiptKey=null;
  if(file){if(file.size>5*1024*1024){$("formMessage").textContent="Dit bestand is groter dan 5 MB. Kies een kleinere foto of een kleiner bestand.";return}receiptKey="r_"+Date.now();try{state.receipts[receiptKey]={name:file.name||"bonnetje-foto",type:file.type,data:await fileToDataURL(file)}}catch(err){$("formMessage").textContent="Bonnetje kon niet worden opgeslagen.";return}}
  const payer=document.querySelector('input[name="payer"]:checked').value;
  const item={id:crypto.randomUUID?crypto.randomUUID():String(Date.now()),description:$("description").value.trim(),amount:Math.round(Number($("amount").value)*100)/100,date:$("date").value,category:$("category").value,payer,member:payer==="member"?$("memberName").value.trim():"",reimbursed:payer==="bank"||$("reimbursed").checked,receiptKey,notes:$("notes").value.trim()};
  state.expenses.push(item);save();e.target.reset();$("date").value=today();$("memberFields").classList.remove("hidden");$("formMessage").textContent="Uitgave opgeslagen.";render();go("transactions");
});
function fileToDataURL(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)})}
function showDetail(id){
  selectedExpense=state.expenses.find(x=>x.id===id);if(!selectedExpense)return;
  const x=selectedExpense;$("detailTitle").textContent=x.description;
  const lines=[["Bedrag",euro(x.amount)],["Datum",formatDate(x.date)],["Begrotingspost",x.category],["Betaling",x.payer==="bank"?"Verenigingsrekening":`Voorgeschoten door ${x.member||"onbekend lid"}`],["Terugbetaling",x.payer==="bank"?"Niet van toepassing":x.reimbursed?"Terugbetaald":"Nog open"],["Notitie",x.notes||"—"]];
  $("detailContent").innerHTML=lines.map(([a,b])=>`<div class="detail-line"><span>${esc(a)}</span><strong>${esc(b)}</strong></div>`).join("");
  if(x.receiptKey&&state.receipts[x.receiptKey]){const r=state.receipts[x.receiptKey];if(r.type.startsWith("image/"))$("detailContent").innerHTML+=`<img class="receipt-preview" src="${r.data}" alt="Bonnetje">`;else $("detailContent").innerHTML+=`<p><a href="${r.data}" download="${escAttr(r.name)}">Bonnetje bekijken/downloaden: ${esc(r.name)}</a></p>`}
  $("togglePaidBtn").classList.toggle("hidden",x.payer==="bank");$("detailDialog").showModal();
}
$("closeDialog").addEventListener("click",()=>$("detailDialog").close());
$("togglePaidBtn").addEventListener("click",()=>{if(!selectedExpense)return;selectedExpense.reimbursed=!selectedExpense.reimbursed;save();render();$("detailDialog").close()});
$("deleteExpenseBtn").addEventListener("click",()=>{if(!selectedExpense||!confirm("Deze uitgave definitief verwijderen?"))return;if(selectedExpense.receiptKey)delete state.receipts[selectedExpense.receiptKey];state.expenses=state.expenses.filter(x=>x.id!==selectedExpense.id);save();render();$("detailDialog").close()});
$("transactionSearch").addEventListener("input",renderTransactions);$("transactionFilter").addEventListener("change",renderTransactions);
$("exportBtn").addEventListener("click",()=>download("aldgillis-finance-backup-"+today()+".json",JSON.stringify(state,null,2),"application/json"));
$("importFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const parsed=JSON.parse(await f.text());if(!Array.isArray(parsed.expenses)||!Array.isArray(parsed.budget))throw new Error("ongeldig");if(confirm("De huidige gegevens worden vervangen door de back-up. Doorgaan?")){state={...state,...parsed};save();render();alert("Back-up teruggezet.")}}catch(err){alert("Dit lijkt geen geldige Aldgillis Finance-back-up.")}e.target.value=""});
$("csvBtn").addEventListener("click",()=>{const rows=[["Datum","Omschrijving","Categorie","Bedrag","Betaald door","Lid","Terugbetaald","Notitie"],...state.expenses.map(x=>[x.date,x.description,x.category,x.amount,x.payer==="bank"?"Verenigingsrekening":"Lid",x.member,x.reimbursed?"Ja":"Nee",x.notes])];const csv=rows.map(row=>row.map(v=>'"'+String(v??"").replace(/"/g,'""')+'"').join(";")).join("\r\n");download("aldgillis-uitgaven-"+today()+".csv","\ufeff"+csv,"text/csv;charset=utf-8")});
$("resetBtn").addEventListener("click",()=>{if(confirm("Weet je zeker dat je alle uitgaven en bonnetjes wilt wissen? Dit kan niet ongedaan worden gemaakt.")){state.expenses=[];state.receipts={};save();render();alert("Uitgaven en bonnetjes gewist. De begroting is behouden.")}});
function download(name,data,type){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error))}
let deferredPrompt=null;window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredPrompt=e;$("installBtn").classList.remove("hidden")});$("installBtn").addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;$("installBtn").classList.add("hidden")});
load();render();

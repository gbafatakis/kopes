let currentResults=null;

function addRow(type,length="",qty=1){
  const container=document.getElementById(type);
  const row=document.createElement("div");
  row.className="row";
  row.innerHTML=`
    <label>${type==="bars"?"Μήκος βέργας":"Μήκος κομματιού"}
      <input class="${type==="bars"?"barInput":"pieceInput"}" type="number" min="0.1" step="0.1" value="${length}" placeholder="cm">
    </label>
    <label>Πλήθος
      <input class="${type==="bars"?"barQty":"pieceQty"}" type="number" min="1" step="1" value="${qty}">
    </label>
    <button class="remove" type="button" aria-label="Διαγραφή">×</button>`;
  row.querySelector(".remove").addEventListener("click",()=>{row.remove();saveProject();});
  container.appendChild(row);
}

function expandInputs(items){
  const out=[];
  items.forEach(x=>{
    for(let i=0;i<x.qty;i++) out.push(x.length);
  });
  return out;
}

function calculate(){
  const bars=expandInputs(collectBarsOnly());
  const pieces=expandInputs(collectPiecesOnly());
  const cutLoss=Math.max(0,Number(document.getElementById("cutLoss").value||5));

  if(!bars.length || !pieces.length){
    alert("Βάλε τουλάχιστον μία βέργα και ένα κομμάτι.");
    return;
  }

  if(pieces.some(p=>p<=0) || bars.some(b=>b<=0)){
    alert("Τα μήκη πρέπει να είναι μεγαλύτερα από 0.");
    return;
  }

  currentResults=optimizeCutting(bars,pieces,{
    cutLoss,
    groupSame:document.getElementById("groupSame").checked,
    minWaste:document.getElementById("minWaste").checked,
    minBars:document.getElementById("minBars").checked,
    largestFirst:document.getElementById("largestFirst").checked,
    barOrder:document.getElementById("barOrder").value
  });

  renderSummary(currentResults);
  renderCutList(currentResults);
  drawBars(currentResults);
  document.getElementById("result").classList.remove("hidden");
  document.getElementById("summary").classList.remove("hidden");
}

function renderSummary(results){
  const usedBars=results.bars.length;
  const sourceLength=results.bars.reduce((s,b)=>s+b.length,0);
  const piecesLength=results.bars.reduce((s,b)=>s+b.used.reduce((x,p)=>x+p.length,0),0);
  const kerf=results.bars.reduce((s,b)=>s+b.used.reduce((x,p)=>x+p.kerf,0),0);
  const waste=results.bars.reduce((s,b)=>s+b.remaining,0);
  const efficiency=sourceLength ? ((piecesLength/sourceLength)*100) : 0;

  document.getElementById("summary").innerHTML=`
    <h2>📊 Σύνοψη</h2>
    <div class="big-stat">
      <div class="stat"><span>Χρησιμοποιημένες βέργες</span><b>${usedBars}</b></div>
      <div class="stat"><span>Κομμάτια</span><b>${results.bars.reduce((s,b)=>s+b.used.length,0)}</b></div>
      <div class="stat"><span>Ρετάλι</span><b>${waste.toFixed(1)} cm</b></div>
      <div class="stat"><span>Αξιοποίηση υλικού</span><b>${efficiency.toFixed(1)}%</b></div>
    </div>
    ${results.unplaced.length ? `<div class="unplaced">⚠️ Δεν χωράνε ${results.unplaced.length} κομμάτια: ${results.unplaced.map(p=>p.length+" cm").join(", ")}</div>` : ""}
  `;
}

function renderCutList(results){
  const el=document.getElementById("cutList");
  el.innerHTML=results.bars.map((b,i)=>{
    const counts={};
    b.used.forEach(p=>counts[p.length]=(counts[p.length]||0)+1);
    const text=Object.entries(counts).map(([len,q])=>`${q} × ${len} cm`).join(" · ");
    return `<div class="cut-line"><b>Βέργα ${i+1} (${b.length} cm):</b> ${text}</div>`;
  }).join("");
}

function clearAll(){
  if(!confirm("Να διαγραφούν όλα τα δεδομένα;")) return;
  localStorage.removeItem(STORAGE_KEY);
  document.getElementById("bars").innerHTML="";
  document.getElementById("pieces").innerHTML="";
  addRow("bars",600,1);
  addRow("pieces",197,1);
  document.getElementById("summary").classList.add("hidden");
  document.getElementById("result").classList.add("hidden");
  currentResults=null;
  saveProject();
}

function toggleTheme(){
  document.body.classList.toggle("dark");
  saveProject();
}

document.addEventListener("DOMContentLoaded",()=>{
  const loaded=loadProject();
  if(!loaded){
    addRow("bars",600,1);
    addRow("pieces",197,1);
    saveProject();
  }

  document.getElementById("addBarBtn").addEventListener("click",()=>addRow("bars"));
  document.getElementById("addPieceBtn").addEventListener("click",()=>addRow("pieces"));
  document.getElementById("calculateBtn").addEventListener("click",calculate);
  document.getElementById("clearBtn").addEventListener("click",clearAll);
  document.getElementById("themeToggle").addEventListener("click",toggleTheme);
  document.getElementById("pdfBtn").addEventListener("click",()=>exportPDF(currentResults));
  enableAutoSave();

  if("serviceWorker" in navigator){
    navigator.serviceWorker.register("./service-worker.js").catch(console.error);
  }
});

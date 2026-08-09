const STORAGE_KEY = "cutmaster-gr-v1";

function collectBarsOnly(){
  return [...document.querySelectorAll("#bars .row")].map(row=>({
    length:Number(row.querySelector(".barInput").value),
    qty:Math.max(1,parseInt(row.querySelector(".barQty").value||1,10))
  })).filter(x=>x.length>0);
}

function collectPiecesOnly(){
  return [...document.querySelectorAll("#pieces .row")].map(row=>({
    length:Number(row.querySelector(".pieceInput").value),
    qty:Math.max(1,parseInt(row.querySelector(".pieceQty").value||1,10))
  })).filter(x=>x.length>0);
}

function saveProject(){
  const data={
    bars:collectBarsOnly(),
    pieces:collectPiecesOnly(),
    settings:{
      cutLoss:Number(document.getElementById("cutLoss").value||5),
      groupSame:document.getElementById("groupSame").checked,
      minWaste:document.getElementById("minWaste").checked,
      minBars:document.getElementById("minBars").checked,
      largestFirst:document.getElementById("largestFirst").checked,
      barOrder:document.getElementById("barOrder").value
    },
    dark:document.body.classList.contains("dark")
  };
  localStorage.setItem(STORAGE_KEY,JSON.stringify(data));
}

function loadProject(){
  const raw=localStorage.getItem(STORAGE_KEY);
  if(!raw) return false;
  try{
    const data=JSON.parse(raw);
    renderInputRows("bars",data.bars||[]);
    renderInputRows("pieces",data.pieces||[]);
    const s=data.settings||{};
    document.getElementById("cutLoss").value=s.cutLoss ?? 5;
    document.getElementById("groupSame").checked=s.groupSame ?? true;
    document.getElementById("minWaste").checked=s.minWaste ?? true;
    document.getElementById("minBars").checked=s.minBars ?? true;
    document.getElementById("largestFirst").checked=s.largestFirst ?? true;
    document.getElementById("barOrder").value=s.barOrder ?? "largest";
    if(data.dark) document.body.classList.add("dark");
    return true;
  }catch(e){ console.error("Load error",e); return false; }
}

function renderInputRows(type,items){
  const container=document.getElementById(type);
  container.innerHTML="";
  items.forEach(item=>addRow(type,item.length,item.qty));
}

function enableAutoSave(){
  document.addEventListener("input",saveProject);
  document.addEventListener("change",saveProject);
}

function colorForLength(value){
  const str = String(value);
  let hash = 0;
  for(let i=0;i<str.length;i++) hash = ((hash<<5)-hash)+str.charCodeAt(i);
  const hue = Math.abs(hash)%360;
  return `hsl(${hue},72%,68%)`;
}

function drawBars(results){
  const visual = document.getElementById("visual");
  visual.innerHTML = "";

  results.bars.forEach((bar, index)=>{
    const card = document.createElement("div");
    card.className = "bar-card";

    const usedMaterial = bar.used.reduce((sum,p)=>sum+p.length,0);
    const kerfTotal = bar.used.reduce((sum,p)=>sum+p.kerf,0);
    const waste = Math.max(0, bar.length-usedMaterial-kerfTotal);

    const head = document.createElement("div");
    head.className = "bar-head";
    head.innerHTML = `<span>Βέργα ${index+1} · ${bar.length} cm</span><span>Ρετάλι ${waste.toFixed(1)} cm</span>`;
    card.appendChild(head);

    const track = document.createElement("div");
    track.className = "bar-track";

    bar.used.forEach((piece)=>{
      const segment = document.createElement("div");
      segment.className = "segment";
      segment.style.width = `${(piece.length/bar.length)*100}%`;
      segment.style.background = colorForLength(piece.length);
      segment.textContent = `${piece.length}`;
      segment.title = `${piece.length} cm`;
      track.appendChild(segment);
    });

    if(waste>0){
      const wasteDiv = document.createElement("div");
      wasteDiv.className = "segment waste";
      wasteDiv.style.width = `${(waste/bar.length)*100}%`;
      wasteDiv.textContent = waste >= 35 ? `ΡΕΤΑΛΙ ${waste.toFixed(0)}` : "";
      track.appendChild(wasteDiv);
    }

    card.appendChild(track);
    const details = document.createElement("div");
    details.className = "cut-list";
    details.innerHTML = bar.used.map((p,i)=>`<div class="cut-line">✂️ Κοπή ${i+1}: <b>${p.length} cm</b>${p.kerf ? ` · απώλεια ${p.kerf} cm` : ""}</div>`).join("");
    card.appendChild(details);
    visual.appendChild(card);
  });
}

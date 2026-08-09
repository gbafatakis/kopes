function exportPDF(results){
  if(!results || !results.bars.length){
    alert("Κάνε πρώτα έναν υπολογισμό.");
    return;
  }

  const totalPieces=results.bars.reduce((s,b)=>s+b.used.length,0);
  const totalLength=results.bars.reduce((s,b)=>s+b.used.reduce((x,p)=>x+p.length,0),0);
  const totalKerf=results.bars.reduce((s,b)=>s+b.used.reduce((x,p)=>x+p.kerf,0),0);
  const totalWaste=results.bars.reduce((s,b)=>s+b.remaining,0);

  const win=window.open("","_blank");
  if(!win){ alert("Ο browser μπλόκαρε το παράθυρο εκτύπωσης."); return; }

  const rows=results.bars.map((b,i)=>{
    const waste=b.remaining;
    return `
      <section class="bar">
        <h2>Βέργα ${i+1} — ${b.length} cm</h2>
        <ol>${b.used.map(p=>`<li>${p.length} cm${p.kerf?` — απώλεια κοπής ${p.kerf} cm`:""}</li>`).join("")}</ol>
        <p><b>Ρετάλι:</b> ${waste.toFixed(1)} cm</p>
      </section>`;
  }).join("");

  win.document.write(`<!doctype html><html lang="el"><head><meta charset="utf-8"><title>CutMaster GR</title>
  <style>
  body{font-family:Arial,sans-serif;padding:25px;color:#111}.bar{border:1px solid #ccc;border-radius:10px;padding:14px;margin:12px 0;break-inside:avoid}
  h1{margin-bottom:4px}h2{font-size:18px;border-bottom:1px solid #ddd;padding-bottom:6px}li{margin:5px 0}.summary{background:#f2f2f2;padding:12px;border-radius:10px}
  @media print{button{display:none}}
  </style></head><body>
  <h1>CutMaster GR — Σχέδιο Κοπών</h1>
  <p>${new Date().toLocaleString("el-GR")}</p>
  <div class="summary"><b>Βέργες:</b> ${results.bars.length} · <b>Κομμάτια:</b> ${totalPieces} · <b>Μήκος κομματιών:</b> ${totalLength.toFixed(1)} cm · <b>Απώλειες:</b> ${totalKerf.toFixed(1)} cm · <b>Ρετάλι:</b> ${totalWaste.toFixed(1)} cm</div>
  ${rows}
  <script>window.onload=()=>window.print();<\/script>
  </body></html>`);
  win.document.close();
}

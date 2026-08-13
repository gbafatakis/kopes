/*
  CutMaster GR optimizer.
  Objective order:
  1) Keep equal lengths together when requested.
  2) Minimize unused material / waste.
  3) Minimize number of used bars when requested.
  4) Prefer larger pieces first when requested.

  Cut-loss model:
  The first cut does not consume an extra kerf before it.
  Every additional piece on the same bar consumes cutLoss.
  This models the space lost by the saw/cutter between adjacent pieces.
*/

function optimizeCutting(barList, pieceList, settings) {
  const bars = barList.map((length, index) => ({id:index+1, length:Number(length)}));
  const pieces = pieceList.map((length, index) => ({id:index+1, length:Number(length)}));

  const order = settings.barOrder === "smallest"
    ? (a,b)=>a.length-b.length
    : (a,b)=>b.length-a.length;
  bars.sort(order);

  // Group equal lengths, then sort groups by size.
  const groups = new Map();
  for (const p of pieces) {
    const key = Number(p.length).toFixed(4);
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(p);
  }

  let grouped = [...groups.values()];
  grouped.sort((a,b) => settings.largestFirst
    ? b[0].length-a[0].length
    : a[0].length-b[0].length);

  // Expand in group order. Equal lengths therefore stay adjacent.
  const items = settings.groupSame ? grouped.flat() : [...pieces].sort((a,b)=>settings.largestFirst ? b.length-a.length : a.length-b.length);

  const solution = bars.map(b => ({
    id:b.id, length:b.length, used:[], remaining:b.length
  }));

  const unplaced = [];

  for (const piece of items) {
    let best = null;
    let bestScore = Infinity;

    for (const bar of solution) {
      const kerf = bar.used.length > 0 ? settings.cutLoss : 0;
      const required = piece.length + kerf;
      if (bar.remaining + 1e-9 < required) continue;

      const after = bar.remaining - required;
      const sameCount = bar.used.filter(x => Math.abs(x.length-piece.length)<1e-9).length;

      // Lower score is better.
      let score = after;
      if (settings.groupSame) score -= sameCount * 100000;
      if (settings.minBars && bar.used.length > 0) score -= 5000;
      if (!settings.minWaste) score += bar.used.length * 0.001;

      if (score < bestScore) {
        bestScore = score;
        best = {bar, kerf, after};
      }
    }

    if (!best) {
      unplaced.push(piece);
      continue;
    }

    best.bar.used.push({length:piece.length, kerf:best.kerf});
    best.bar.remaining = best.after;
  }

  // A small improvement pass: sort each bar by length descending.
  for (const bar of solution) {
    bar.used.sort((a,b)=>b.length-a.length);
  }

  return {bars:solution.filter(b=>b.used.length>0), unusedBars:solution.filter(b=>b.used.length===0), unplaced};
}

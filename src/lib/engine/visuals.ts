/* eslint-disable */
// Pembangkit visual SVG/HTML untuk soal & bantuan. Semua output dibuat internal oleh engine.
/* ---------- visual helpers (SVG) ---------- */
export const COL = { a: "#c7d2fe", b: "#fde68a", c: "#bbf7d0", d: "#fecaca", e: "#e9d5ff", f: "#bae6fd" };
export const DEFS =
  '<defs><marker id="ah" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#6366f1"/></marker><marker id="ahr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M0 0L10 5L0 10z" fill="#dc2626"/></marker></defs>';
export function svgWrap(w, h, inner) {
  return `<svg class="viz" viewBox="0 0 ${w} ${h}" width="100%" style="max-width:${Math.round(w * 1.45)}px" xmlns="http://www.w3.org/2000/svg" font-family="Nunito,sans-serif" font-size="14">${DEFS}${inner}</svg>`;
}
export function barModel(rows, opt?) {
  opt = opt || {};
  const uw = opt.uw || 30,
    x0 = opt.lw || 96;
  const maxU = Math.max(...rows.map((r) => r.parts.reduce((s, p) => s + p.u, 0)));
  const hasTot = rows.some((r) => r.total != null);
  const W = x0 + maxU * uw + (hasTot ? 90 : 10) + (opt.side ? 110 : 0);
  const rh = 48;
  const y0 = opt.top ? 36 : 10;
  const H = y0 + rows.length * rh;
  let s = "";
  rows.forEach((row, i) => {
    const y = y0 + i * rh;
    s += `<text x="${x0 - 10}" y="${y + 19}" text-anchor="end" font-weight="800" fill="#334155">${row.name}</text>`;
    let x = x0;
    row.parts.forEach((p) => {
      const w = p.u * uw;
      s += `<rect x="${x}" y="${y}" width="${w}" height="28" rx="3" fill="${p.c || COL.a}" stroke="#475569" stroke-width="1.5" ${p.dash ? 'stroke-dasharray="5 3"' : ""}/>`;
      if (p.split > 1)
        for (let k = 1; k < p.split; k++) {
          const xx = x + (w * k) / p.split;
          s += `<line x1="${xx}" y1="${y}" x2="${xx}" y2="${y + 28}" stroke="#475569"/>`;
        }
      if (p.label != null && p.label !== "")
        s += `<text x="${x + w / 2}" y="${y + 19}" text-anchor="middle" font-weight="800" fill="#1e293b">${p.label}</text>`;
      x += w;
    });
    if (row.total != null)
      s += `<path d="M${x + 6} ${y} q6 0 6 6 v16 q0 6 -6 6" fill="none" stroke="#475569" stroke-width="1.5"/><text x="${x + 18}" y="${y + 19}" font-weight="800" fill="#b91c1c">${row.total}</text>`;
  });
  if (opt.side) {
    const ya = y0,
      yb = y0 + (rows.length - 1) * rh + 28,
      x = x0 + maxU * uw + (hasTot ? 80 : 12),
      m = (ya + yb) / 2;
    s += `<path d="M${x} ${ya} q9 0 9 9 V${m - 6} l7 6 l-7 6 V${yb - 9} q0 9 -9 9" fill="none" stroke="#475569" stroke-width="1.5"/><text x="${x + 22}" y="${m + 5}" font-weight="900" fill="#b91c1c">${opt.side}</text>`;
  }
  if (opt.top) {
    const a = x0 + opt.top.u0 * uw,
      b = x0 + opt.top.u1 * uw,
      y = y0 - 6;
    s += `<path d="M${a} ${y} q0 -8 8 -8 H${(a + b) / 2 - 6} l6 -7 l6 7 H${b - 8} q8 0 8 8" fill="none" stroke="#475569" stroke-width="1.5"/><text x="${(a + b) / 2}" y="${y - 18}" text-anchor="middle" font-weight="900" fill="#b91c1c">${opt.top.label}</text>`;
  }
  return svgWrap(W, H, s);
}
export function numberLine(o) {
  const n = o.n,
    gap = Math.min(60, 560 / (n - 1)),
    W = 80 + gap * (n - 1),
    y = o.jumps && o.jumps.length ? 72 : o.arrow != null ? 56 : 36,
    H = y + 40;
  let s = `<line x1="16" y1="${y}" x2="${W - 16}" y2="${y}" stroke="#334155" stroke-width="2"/>`;
  for (let i = 0; i < n; i++) {
    const x = 40 + i * gap;
    const lab = o.labels && o.labels[i] != null ? o.labels[i] : null;
    const big = lab != null || (o.major && i % o.major === 0);
    s += `<line x1="${x}" y1="${y - (big ? 10 : 6)}" x2="${x}" y2="${y + (big ? 10 : 6)}" stroke="#334155" stroke-width="2"/>`;
    if (lab != null) s += `<text x="${x}" y="${y + 30}" text-anchor="middle" font-weight="800">${lab}</text>`;
  }
  (o.jumps || []).forEach((j) => {
    const x1 = 40 + j[0] * gap,
      x2 = 40 + j[1] * gap;
    s += `<path d="M${x1} ${y - 9} Q${(x1 + x2) / 2} ${y - 50} ${x2 - 2} ${y - 10}" fill="none" stroke="#6366f1" stroke-width="2" marker-end="url(#ah)"/><text x="${(x1 + x2) / 2}" y="${y - 36}" text-anchor="middle" fill="#4338ca" font-weight="800" font-size="12">${j[2]}</text>`;
  });
  if (o.arrow != null) {
    const x = 40 + o.arrow * gap;
    s += `<line x1="${x}" y1="${y - 46}" x2="${x}" y2="${y - 14}" stroke="#dc2626" stroke-width="3" marker-end="url(#ahr)"/><text x="${x}" y="${y - 50}" text-anchor="middle" font-weight="900" fill="#dc2626">?</text>`;
  }
  return svgWrap(W, H, s);
}
export function rectSvg(wl, hl, inside?) {
  const s = `<rect x="70" y="20" width="240" height="120" rx="4" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/><text x="190" y="162" text-anchor="middle" font-weight="800">${wl}</text><text x="62" y="85" text-anchor="end" font-weight="800">${hl}</text>${inside ? `<text x="190" y="86" text-anchor="middle" font-weight="900" fill="#b91c1c">${inside}</text>` : ""}`;
  return svgWrap(380, 175, s);
}
export function lShapeSvg(W, Hh, w, h, u) {
  const sx = 220 / W,
    sy = 150 / Hh,
    X = 60,
    Y = 20,
    ww = W * sx,
    hh = Hh * sy,
    cw = w * sx,
    ch = h * sy;
  const d = `M${X} ${Y} H${X + ww - cw} V${Y + ch} H${X + ww} V${Y + hh} H${X} Z`;
  const s = `<path d="${d}" fill="#ccfbf1" stroke="#0f766e" stroke-width="2"/><rect x="${X + ww - cw}" y="${Y}" width="${cw}" height="${ch}" fill="none" stroke="#94a3b8" stroke-dasharray="5 4"/><text x="${X + ww / 2}" y="${Y + hh + 22}" text-anchor="middle" font-weight="800">${W} ${u}</text><text x="${X - 8}" y="${Y + hh / 2}" text-anchor="end" font-weight="800">${Hh} ${u}</text><text x="${X + ww - cw / 2}" y="${Y + ch + 18}" text-anchor="middle" font-weight="800" fill="#64748b">${w} ${u}</text><text x="${X + ww + 6}" y="${Y + ch / 2 + 5}" font-weight="800" fill="#64748b">${h} ${u}</text>`;
  return svgWrap(360, 210, s);
}
export function gridShape(type, b, h, ox, cols, rows) {
  const c = 22,
    X = 10,
    Y = 10;
  let s = "";
  for (let i = 0; i <= cols; i++)
    s += `<line x1="${X + i * c}" y1="${Y}" x2="${X + i * c}" y2="${Y + rows * c}" stroke="#e2e8f0"/>`;
  for (let j = 0; j <= rows; j++)
    s += `<line x1="${X}" y1="${Y + j * c}" x2="${X + cols * c}" y2="${Y + j * c}" stroke="#e2e8f0"/>`;
  const by = Y + (rows - 1) * c,
    bx = X + c;
  let pts;
  if (type === "tri")
    pts = [
      [bx, by],
      [bx + b * c, by],
      [bx + ox * c, by - h * c],
    ];
  else if (type === "para")
    pts = [
      [bx, by],
      [bx + b * c, by],
      [bx + (b + ox) * c, by - h * c],
      [bx + ox * c, by - h * c],
    ];
  else if (type === "trap")
    pts = [
      [bx, by],
      [bx + b * c, by],
      [bx + (ox + h) * c > bx + b * c ? bx + b * c : bx + (ox + h) * c, by - h * c],
      [bx + ox * c, by - h * c],
    ];
  else
    pts = [
      [bx, by],
      [bx + b * c, by],
      [bx + b * c, by - h * c],
      [bx, by - h * c],
    ];
  s += `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="rgba(34,197,94,.3)" stroke="#15803d" stroke-width="2.5"/>`;
  return svgWrap(X * 2 + cols * c, Y * 2 + rows * c, s);
}
export function trapGrid(a, b, h, ox, cols, rows) {
  const c = 22,
    X = 10,
    Y = 10;
  let s = "";
  for (let i = 0; i <= cols; i++)
    s += `<line x1="${X + i * c}" y1="${Y}" x2="${X + i * c}" y2="${Y + rows * c}" stroke="#e2e8f0"/>`;
  for (let j = 0; j <= rows; j++)
    s += `<line x1="${X}" y1="${Y + j * c}" x2="${X + cols * c}" y2="${Y + j * c}" stroke="#e2e8f0"/>`;
  const by = Y + (rows - 1) * c,
    bx = X + c;
  const pts = [
    [bx, by],
    [bx + b * c, by],
    [bx + (ox + a) * c, by - h * c],
    [bx + ox * c, by - h * c],
  ];
  s += `<polygon points="${pts.map((p) => p.join(",")).join(" ")}" fill="rgba(34,197,94,.3)" stroke="#15803d" stroke-width="2.5"/>`;
  return svgWrap(X * 2 + cols * c, Y * 2 + rows * c, s);
}
export function fracBar(n, k, lab, shLab) {
  const W = Math.min(460, n * 46),
    cw = W / n;
  let s = "";
  for (let i = 0; i < n; i++)
    s += `<rect x="${20 + i * cw}" y="34" width="${cw}" height="38" fill="${i < k ? "#86efac" : "#fff"}" stroke="#334155" stroke-width="1.5"/>`;
  if (lab)
    s += `<path d="M20 26 q0 -8 8 -8 H${20 + W / 2 - 6} l6 -7 l6 7 H${20 + W - 8} q8 0 8 8" fill="none" stroke="#475569" stroke-width="1.5"/><text x="${20 + W / 2}" y="10" text-anchor="middle" font-weight="900" fill="#b91c1c">${lab}</text>`;
  if (shLab)
    s += `<path d="M20 80 q0 8 8 8 H${20 + (k * cw) / 2 - 6} l6 7 l6 -7 H${20 + k * cw - 8} q8 0 8 -8" fill="none" stroke="#475569" stroke-width="1.5"/><text x="${20 + (k * cw) / 2}" y="114" text-anchor="middle" font-weight="900" fill="#15803d">${shLab}</text>`;
  return svgWrap(W + 40, shLab ? 122 : 84, s);
}
export function dotsSquare(n) {
  const c = 26;
  let s = "";
  const cols = ["#6366f1", "#f59e0b", "#10b981", "#ec4899", "#0ea5e9", "#8b5cf6"];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++) {
      const l = Math.max(i, j);
      s += `<circle cx="${20 + j * c}" cy="${20 + i * c}" r="9" fill="${cols[l % 6]}"/>`;
    }
  let lab = "";
  for (let l = 0; l < n; l++)
    lab += `<text x="${20 + n * c + 8}" y="${24 + l * c}" font-size="12" font-weight="800" fill="${cols[l % 6]}">+${2 * l + 1}</text>`;
  return svgWrap(n * c + 70, n * c + 14, s + lab);
}
export function polySvg(n) {
  const R = 80,
    cx = 110,
    cy = 100;
  const p = [];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    p.push([cx + R * Math.cos(a), cy + R * Math.sin(a)]);
  }
  let s = "";
  for (let i = 0; i < n; i++)
    for (let j = i + 1; j < n; j++)
      s += `<line x1="${p[i][0]}" y1="${p[i][1]}" x2="${p[j][0]}" y2="${p[j][1]}" stroke="#a5b4fc" stroke-width="2"/>`;
  p.forEach(
    (q, i) =>
      (s += `<circle cx="${q[0]}" cy="${q[1]}" r="13" fill="#4f46e5"/><text x="${q[0]}" y="${q[1] + 5}" text-anchor="middle" fill="#fff" font-weight="800">${String.fromCharCode(65 + i)}</text>`),
  );
  return svgWrap(220, 200, s);
}
export function partWhole(w, a, b) {
  const s = `<circle cx="150" cy="40" r="30" fill="#e0e7ff" stroke="#4338ca" stroke-width="2"/><text x="150" y="46" text-anchor="middle" font-weight="900">${w}</text><line x1="130" y1="62" x2="92" y2="104" stroke="#475569" stroke-width="2"/><line x1="170" y1="62" x2="208" y2="104" stroke="#475569" stroke-width="2"/><circle cx="80" cy="128" r="28" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="80" y="134" text-anchor="middle" font-weight="900">${a}</text><circle cx="220" cy="128" r="28" fill="#fef3c7" stroke="#b45309" stroke-width="2"/><text x="220" y="134" text-anchor="middle" font-weight="900">${b}</text><text x="150" y="98" text-anchor="middle" font-size="12" fill="#64748b" font-weight="700">whole</text><text x="80" y="176" text-anchor="middle" font-size="12" fill="#64748b" font-weight="700">part</text><text x="220" y="176" text-anchor="middle" font-size="12" fill="#64748b" font-weight="700">part</text>`;
  return svgWrap(300, 184, s);
}
export function placeChart(heads, vals) {
  const cw = 86;
  let s = "";
  heads.forEach((h, i) => {
    s += `<rect x="${10 + i * cw}" y="10" width="${cw}" height="30" fill="#0f766e"/><text x="${10 + i * cw + cw / 2}" y="30" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">${h}</text><rect x="${10 + i * cw}" y="40" width="${cw}" height="44" fill="#f0fdfa" stroke="#0f766e"/><text x="${10 + i * cw + cw / 2}" y="68" text-anchor="middle" font-weight="900" font-size="18">${vals[i]}</text>`;
  });
  return svgWrap(20 + heads.length * cw, 94, s);
}
export function flowChips(items) {
  return `<div class="flow">${items.map((t, i) => (i ? "<em>→</em>" : "") + `<span class="${t === "?" ? "q" : ""}">${t}</span>`).join("")}</div>`;
}
export function travelSvg(l1, l2, lj) {
  const s = `<line x1="40" y1="60" x2="380" y2="60" stroke="#334155" stroke-width="3"/><circle cx="40" cy="60" r="8" fill="#dc2626"/><circle cx="380" cy="60" r="8" fill="#2563eb"/><text x="40" y="92" text-anchor="middle" font-weight="900">A</text><text x="380" y="92" text-anchor="middle" font-weight="900">B</text><text x="40" y="30" font-size="22">🚗</text><text x="345" y="30" font-size="22">🚙</text><line x1="72" y1="36" x2="150" y2="36" stroke="#dc2626" stroke-width="2.5" marker-end="url(#ahr)"/><line x1="340" y1="36" x2="262" y2="36" stroke="#2563eb" stroke-width="2.5" marker-end="url(#ah)"/><text x="110" y="54" text-anchor="middle" font-size="12" font-weight="800" fill="#dc2626">${l1}</text><text x="300" y="54" text-anchor="middle" font-size="12" font-weight="800" fill="#2563eb">${l2}</text><text x="210" y="116" text-anchor="middle" font-weight="900">${lj}</text>`;
  return svgWrap(420, 124, s);
}
export function treesSvg(gaps, both) {
  let s = `<line x1="20" y1="70" x2="${40 + gaps * 70}" y2="70" stroke="#94a3b8" stroke-width="6" stroke-linecap="round"/>`;
  for (let i = 0; i <= gaps; i++) {
    if (!both && i === gaps) break;
    s += `<text x="${30 + i * 70 - 10}" y="62" font-size="26">🌳</text>`;
    if (i < gaps)
      s += `<text x="${30 + i * 70 + 35}" y="98" text-anchor="middle" font-size="12" font-weight="800" fill="#475569">gap ${i + 1}</text>`;
  }
  return svgWrap(60 + gaps * 70, 108, s);
}
export function emojiGroups(n, per, emo) {
  let h = '<div class="pic">';
  for (let i = 0; i < n; i++) h += `<div class="grp">${emo.repeat(per)}</div>`;
  return h + "</div>";
}
export function emojiRows(list) {
  return (
    '<div class="pic">' +
    list.map(([c, e]) => `<div class="grp" style="max-width:240px">${e.repeat(c)}</div>`).join("") +
    "</div>"
  );
}

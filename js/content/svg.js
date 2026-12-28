// SVG figure helpers. Every figure is generated from data, so the answer is always computed, never typed by hand.
import { esc, range } from '../core/util.js';

export const COLORS = {
  red: '#e4572e', blue: '#2e86de', green: '#2fa36b', yellow: '#f4c430', purple: '#8e6bd8', orange: '#f28c28',
};
export const COLOR_NAMES = Object.keys(COLORS);
const INK = '#2b2a4a';
const FONT = 'font-family="system-ui,-apple-system,Helvetica,Arial,sans-serif"';

export function svg(w, h, body, label = 'Picture') {
  return `<svg class="fig" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label)}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
}

export function text(x, y, str, { size = 20, weight = 700, fill = INK, anchor = 'middle' } = {}) {
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}" dominant-baseline="central" ${FONT}>${esc(str)}</text>`;
}

function poly(points, fill, stroke = INK, sw = 2.5) {
  return `<polygon points="${points.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`;
}

function regular(n, cx, cy, r, rot = -Math.PI / 2) {
  return range(n).map((i) => [cx + r * Math.cos(rot + (2 * Math.PI * i) / n), cy + r * Math.sin(rot + (2 * Math.PI * i) / n)]);
}

export const SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon', 'pentagon', 'heart'];
export const SHAPE_CORNERS = { triangle: 3, square: 4, diamond: 4, pentagon: 5, hexagon: 6, circle: 0 };

export function shape(kind, cx, cy, r, color = 'blue') {
  const fill = COLORS[color] || color;
  switch (kind) {
    case 'circle': return `<circle cx="${cx}" cy="${cy}" r="${r * 0.9}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`;
    case 'square': return `<rect x="${cx - r * 0.82}" y="${cy - r * 0.82}" width="${r * 1.64}" height="${r * 1.64}" rx="2" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>`;
    case 'triangle': return poly([[cx, cy - r], [cx - r * 0.98, cy + r * 0.72], [cx + r * 0.98, cy + r * 0.72]], fill);
    case 'diamond': return poly([[cx, cy - r], [cx + r * 0.75, cy], [cx, cy + r], [cx - r * 0.75, cy]], fill);
    case 'hexagon': return poly(regular(6, cx, cy, r, 0), fill);
    case 'pentagon': return poly(regular(5, cx, cy + r * 0.08, r), fill);
    case 'star': {
      const pts = range(10).map((i) => {
        const rr = i % 2 ? r * 0.45 : r;
        const a = -Math.PI / 2 + (Math.PI * i) / 5;
        return [cx + rr * Math.cos(a), cy + rr * Math.sin(a) + r * 0.08];
      });
      return poly(pts, fill);
    }
    case 'heart': {
      const s = r / 10;
      return `<path d="M ${cx} ${cy + 8 * s} C ${cx - 14 * s} ${cy - 1 * s}, ${cx - 9 * s} ${cy - 11 * s}, ${cx} ${cy - 5 * s} C ${cx + 9 * s} ${cy - 11 * s}, ${cx + 14 * s} ${cy - 1 * s}, ${cx} ${cy + 8 * s} Z" fill="${fill}" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>`;
    }
    default: throw new Error('Unknown shape ' + kind);
  }
}

export function shapeChoice(kind, color) {
  return svg(70, 70, shape(kind, 35, 35, 26, color), `${color} ${kind}`);
}

/** A row of shapes with an optional "?" box at the end. */
export function shapeRow(items, { question = true, size = 24 } = {}) {
  const gap = size * 2.3;
  const n = items.length + (question ? 1 : 0);
  const w = Math.max(gap * n + 10, 100);
  let body = items.map((it, i) => shape(it.kind, 5 + gap * i + gap / 2, size + 10, size, it.color)).join('');
  if (question) {
    const x = 5 + gap * items.length;
    body += `<rect x="${x + 6}" y="8" width="${gap - 12}" height="${size * 2 + 4}" rx="8" fill="#fff7d6" stroke="#d9a400" stroke-width="2.5" stroke-dasharray="6 4"/>${text(x + gap / 2, size + 10, '?', { size: 28 })}`;
  }
  return svg(w, size * 2 + 20, body, 'A row of shapes');
}

export function dieFace(x, y, s, n, { fill = '#fff' } = {}) {
  const p = {
    1: [[0.5, 0.5]], 2: [[0.27, 0.27], [0.73, 0.73]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]],
    4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
    5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]],
    6: [[0.27, 0.22], [0.73, 0.22], [0.27, 0.5], [0.73, 0.5], [0.27, 0.78], [0.73, 0.78]],
  }[n];
  return `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${s * 0.16}" fill="${fill}" stroke="${INK}" stroke-width="2.5"/>` +
    p.map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${s * 0.085}" fill="${INK}"/>`).join('');
}

export function diceRow(values) {
  const s = 74, gap = 22;
  return svg(values.length * (s + gap) + gap, s + 24, values.map((v, i) => dieFace(gap + i * (s + gap), 12, s, v)).join(''), 'Dice');
}

export function clock(h, m, size = 230) {
  const c = size / 2, r = size / 2 - 8;
  let body = `<circle cx="${c}" cy="${c}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 0; i < 60; i++) {
    const a = (i * 6 * Math.PI) / 180;
    const r1 = i % 5 === 0 ? r - 13 : r - 7;
    body += `<line x1="${c + r1 * Math.sin(a)}" y1="${c - r1 * Math.cos(a)}" x2="${c + (r - 2) * Math.sin(a)}" y2="${c - (r - 2) * Math.cos(a)}" stroke="${INK}" stroke-width="${i % 5 === 0 ? 3 : 1.2}"/>`;
  }
  for (let n = 1; n <= 12; n++) {
    const a = (n * 30 * Math.PI) / 180;
    body += text(c + (r - 32) * Math.sin(a), c - (r - 32) * Math.cos(a), String(n), { size: size * 0.1 });
  }
  const ha = (((h % 12) + m / 60) * 30 * Math.PI) / 180;
  const ma = (m * 6 * Math.PI) / 180;
  body += `<line x1="${c}" y1="${c}" x2="${c + r * 0.5 * Math.sin(ha)}" y2="${c - r * 0.5 * Math.cos(ha)}" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>`;
  body += `<line x1="${c}" y1="${c}" x2="${c + r * 0.8 * Math.sin(ma)}" y2="${c - r * 0.8 * Math.cos(ma)}" stroke="${COLORS.red}" stroke-width="5" stroke-linecap="round"/>`;
  body += `<circle cx="${c}" cy="${c}" r="8" fill="${INK}"/>`;
  return svg(size, size, body, 'A clock');
}

/** Base-ten blocks: tall rods of ten and loose unit squares. */
export function blocks(tens, ones) {
  const u = 13, rodGap = 10, rodsW = tens * (u + rodGap);
  const perRow = 5, onesRows = Math.ceil(ones / perRow);
  const w = rodsW + (ones ? perRow * (u + 4) + 30 : 0) + 20;
  const h = 10 * u + 24;
  let body = '';
  for (let t = 0; t < tens; t++) {
    for (let k = 0; k < 10; k++) {
      body += `<rect x="${10 + t * (u + rodGap)}" y="${12 + k * u}" width="${u}" height="${u}" fill="#7fb7ea" stroke="${INK}" stroke-width="1.5"/>`;
    }
  }
  const ox = 10 + rodsW + 20;
  for (let i = 0; i < ones; i++) {
    const r = Math.floor(i / perRow), c = i % perRow;
    body += `<rect x="${ox + c * (u + 4)}" y="${12 + (10 - onesRows) * u + r * (u + 6)}" width="${u}" height="${u}" fill="#f4c430" stroke="${INK}" stroke-width="1.5"/>`;
  }
  return svg(Math.max(w, 60), h, body, `${tens} rods and ${ones} small squares`);
}

/** A row of towers in a simple 3D (oblique) view. Every cube's front face is visible. */
export function cubeTowers(heights, s = 38) {
  const d = s * 0.45, pad = 12;
  const maxH = Math.max(...heights);
  const w = pad * 2 + heights.length * s + d;
  const h = pad * 2 + maxH * s + d;
  const base = h - pad;
  let body = '';
  heights.forEach((ht, i) => {
    for (let j = 0; j < ht; j++) {
      const x = pad + i * s, y = base - (j + 1) * s;
      body += poly([[x + s, y + s], [x + s + d, y + s - d], [x + s + d, y - d], [x + s, y]], '#5f9bd6', INK, 2);
      body += poly([[x, y], [x + d, y - d], [x + s + d, y - d], [x + s, y]], '#cfe6fb', INK, 2);
      body += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="#93c3f0" stroke="${INK}" stroke-width="2"/>`;
    }
  });
  return svg(w, h, body, 'Towers of cubes');
}

/** Cells on a square grid. cells: [{r,c,color}] in an n×n frame; draws grid lines. */
export function gridCells(n, cells, { cell = 36, mirrorLine = false, lines = true } = {}) {
  const pad = 6, size = n * cell;
  const w = size + pad * 2 + (mirrorLine ? 30 : 0);
  let body = `<rect x="${pad}" y="${pad}" width="${size}" height="${size}" fill="#fff" stroke="${INK}" stroke-width="2.5"/>`;
  for (const { r, c, color } of cells) {
    body += `<rect x="${pad + c * cell}" y="${pad + r * cell}" width="${cell}" height="${cell}" fill="${COLORS[color] || color}"/>`;
  }
  if (lines) {
    for (let i = 1; i < n; i++) {
      body += `<line x1="${pad + i * cell}" y1="${pad}" x2="${pad + i * cell}" y2="${pad + size}" stroke="#9a98b5" stroke-width="1.2"/>`;
      body += `<line x1="${pad}" y1="${pad + i * cell}" x2="${pad + size}" y2="${pad + i * cell}" stroke="#9a98b5" stroke-width="1.2"/>`;
    }
  }
  body += `<rect x="${pad}" y="${pad}" width="${size}" height="${size}" fill="none" stroke="${INK}" stroke-width="2.5"/>`;
  if (mirrorLine) {
    const x = pad + size + 18;
    body += `<line x1="${x}" y1="0" x2="${x}" y2="${size + pad * 2}" stroke="${COLORS.blue}" stroke-width="4" stroke-dasharray="8 5"/>`;
  }
  return svg(w, size + pad * 2, body, 'A grid picture');
}

/** A polyomino drawn centred with no grid frame (used for turning shapes). */
export function polyomino(cells, { cell = 22, color = 'purple', frame = 3 } = {}) {
  const rs = cells.map((p) => p[0]), cs = cells.map((p) => p[1]);
  const minR = Math.min(...rs), minC = Math.min(...cs);
  const hR = Math.max(...rs) - minR + 1, hC = Math.max(...cs) - minC + 1;
  const W = frame * cell + 16;
  const ox = (W - hC * cell) / 2, oy = (W - hR * cell) / 2;
  const body = cells.map(([r, c]) => `<rect x="${ox + (c - minC) * cell}" y="${oy + (r - minR) * cell}" width="${cell}" height="${cell}" fill="${COLORS[color]}" stroke="${INK}" stroke-width="2"/>`).join('');
  return svg(W, W, body, 'A shape made of squares');
}

export function balance(left, right, tilt = 0) {
  // tilt: -1 left side down, 0 level, +1 right side down
  const W = 380, H = 230, cx = W / 2, cy = 90, L = 128;
  const a = (tilt * 9 * Math.PI) / 180;
  const lx = cx - L * Math.cos(a), ly = cy - L * Math.sin(a);
  const rx = cx + L * Math.cos(a), ry = cy + L * Math.sin(a);
  let body = poly([[cx, cy + 6], [cx - 34, H - 12], [cx + 34, H - 12]], '#d9d6ef', INK, 2.5);
  body += `<line x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" stroke="${INK}" stroke-width="7" stroke-linecap="round"/>`;
  body += `<circle cx="${cx}" cy="${cy}" r="7" fill="${INK}"/>`;
  const pan = (px, py, items) => {
    const panY = py + 58;
    let s = `<line x1="${px}" y1="${py}" x2="${px - 44}" y2="${panY}" stroke="${INK}" stroke-width="1.8"/><line x1="${px}" y1="${py}" x2="${px + 44}" y2="${panY}" stroke="${INK}" stroke-width="1.8"/>`;
    s += `<path d="M ${px - 56} ${panY} Q ${px} ${panY + 22} ${px + 56} ${panY} Z" fill="#efe9ff" stroke="${INK}" stroke-width="2.5"/>`;
    const per = 3, sz = 15;
    items.forEach((it, i) => {
      const row = Math.floor(i / per), col = i % per;
      const inRow = Math.min(per, items.length - row * per);
      const x = px - ((inRow - 1) * sz * 2.2) / 2 + col * sz * 2.2;
      const y = panY - sz - 2 - row * sz * 2.1;
      s += it.emoji ? text(x, y - 4, it.emoji, { size: 34, weight: 400 }) : shape(it.kind, x, y, sz, it.color);
    });
    return s;
  };
  body += pan(lx, ly, left) + pan(rx, ry, right);
  return svg(W, H, body, 'A balance scale');
}

export function ruler(cm, a, b) {
  const u = 40, pad = 22, W = pad * 2 + cm * u, H = 130;
  let body = `<rect x="${pad - 10}" y="62" width="${cm * u + 20}" height="56" rx="6" fill="#fde9a9" stroke="${INK}" stroke-width="2.5"/>`;
  for (let i = 0; i <= cm; i++) {
    const x = pad + i * u;
    body += `<line x1="${x}" y1="62" x2="${x}" y2="${84}" stroke="${INK}" stroke-width="2.5"/>`;
    body += text(x, 100, String(i), { size: 17 });
    if (i < cm) body += `<line x1="${x + u / 2}" y1="62" x2="${x + u / 2}" y2="74" stroke="${INK}" stroke-width="1.5"/>`;
  }
  const x1 = pad + a * u, x2 = pad + b * u;
  body += `<rect x="${x1 + 14}" y="30" width="${x2 - x1 - 14}" height="24" fill="${COLORS.orange}" stroke="${INK}" stroke-width="2"/>`;
  body += poly([[x1, 42], [x1 + 14, 30], [x1 + 14, 54]], '#f6d7a7', INK, 2);
  body += `<rect x="${x2 - 12}" y="30" width="12" height="24" fill="#f49ac1" stroke="${INK}" stroke-width="2"/>`;
  body += `<line x1="${x1}" y1="42" x2="${x1}" y2="62" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/><line x1="${x2}" y1="54" x2="${x2}" y2="62" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/>`;
  return svg(W, H, body, 'A pencil above a ruler');
}

export function numberLine(labels, qIndex) {
  const n = labels.length, gap = 74, pad = 34, W = pad * 2 + (n - 1) * gap, H = 104;
  let body = `<line x1="10" y1="40" x2="${W - 10}" y2="40" stroke="${INK}" stroke-width="3"/>`;
  body += poly([[W - 4, 40], [W - 16, 33], [W - 16, 47]], INK);
  labels.forEach((lab, i) => {
    const x = pad + i * gap;
    body += `<line x1="${x}" y1="28" x2="${x}" y2="52" stroke="${INK}" stroke-width="3"/>`;
    if (i === qIndex) body += `<rect x="${x - 24}" y="62" width="48" height="34" rx="7" fill="#fff7d6" stroke="#d9a400" stroke-width="2.5"/>${text(x, 79, '?', { size: 22 })}`;
    else if (lab !== null) body += text(x, 78, String(lab), { size: 20 });
  });
  return svg(W, H, body, 'A number line');
}

const COIN = { 1: { r: 25, fill: '#d08a4b', label: '1¢' }, 5: { r: 29, fill: '#cfd2d8', label: '5¢' }, 10: { r: 23, fill: '#dfe2e8', label: '10¢' }, 25: { r: 33, fill: '#c3c7cf', label: '25¢' } };
export function coins(values) {
  let x = 14, body = '';
  for (const v of values) {
    const c = COIN[v];
    x += c.r;
    body += `<circle cx="${x}" cy="44" r="${c.r}" fill="${c.fill}" stroke="${INK}" stroke-width="2.5"/><circle cx="${x}" cy="44" r="${c.r - 5}" fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="1.5"/>${text(x, 45, c.label, { size: v >= 10 ? 15 : 16 })}`;
    x += c.r + 10;
  }
  return svg(x + 4, 90, body, 'Coins');
}

/** Rows like  ▲ + ▲ = 8 . Each row is an array of tokens: {kind,color} | '+' | '=' | number. */
export function shapeEquations(rows) {
  const tok = 52, H = rows.length * 64 + 12;
  let maxW = 0, body = '';
  rows.forEach((row, r) => {
    let x = 16;
    const y = 38 + r * 64;
    for (const t of row) {
      if (typeof t === 'object') { body += shape(t.kind, x + 22, y, 21, t.color); x += tok; }
      else if (t === '+' || t === '=') { body += text(x + 14, y, t, { size: 30 }); x += 30; }
      else { body += text(x + 22, y, String(t), { size: 30 }); x += tok; }
    }
    maxW = Math.max(maxW, x);
  });
  return svg(maxW + 10, H, body, 'Shape equations');
}

/** g boxes each holding k dots, plus `extra` loose dots. */
export function groups(g, k, extra = 0) {
  const per = Math.min(k, 3), rows = Math.ceil(k / per);
  const bw = per * 24 + 18, bh = rows * 24 + 18;
  let x = 10, body = '';
  for (let i = 0; i < g; i++) {
    body += `<rect x="${x}" y="10" width="${bw}" height="${bh}" rx="12" fill="#f0efff" stroke="${INK}" stroke-width="2.5"/>`;
    for (let j = 0; j < k; j++) body += `<circle cx="${x + 21 + (j % per) * 24}" cy="${31 + Math.floor(j / per) * 24}" r="8.5" fill="${COLORS.red}" stroke="${INK}" stroke-width="1.5"/>`;
    x += bw + 14;
  }
  for (let j = 0; j < extra; j++) body += `<circle cx="${x + 12 + (j % 2) * 24}" cy="${31 + Math.floor(j / 2) * 24}" r="8.5" fill="${COLORS.red}" stroke="${INK}" stroke-width="1.5"/>`;
  if (extra) x += 60;
  return svg(x, Math.max(bh, Math.ceil(extra / 2) * 24 + 10) + 20, body, 'Boxes of dots');
}

/** Scattered shapes placed on a jittered grid (no overlaps). */
export function scatter(items, rng, { cols = 6 } = {}) {
  const cell = 66, rows = Math.ceil(items.length / cols);
  const slots = rng.shuffle(range(rows * cols)).slice(0, items.length);
  const body = items.map((it, i) => {
    const s = slots[i], r = Math.floor(s / cols), c = s % cols;
    return shape(it.kind, c * cell + cell / 2 + rng.int(-6, 6), r * cell + cell / 2 + rng.int(-6, 6), 22, it.color);
  }).join('');
  return svg(cols * cell, rows * cell, body, 'Many shapes');
}

/** Square grid with emoji items and a kangaroo start cell. */
export function pathGrid(n, start, items, cell = 58) {
  const pad = 6, size = n * cell;
  let body = `<rect x="${pad}" y="${pad}" width="${size}" height="${size}" fill="#fffdf3" stroke="${INK}" stroke-width="2.5"/>`;
  for (let i = 1; i < n; i++) {
    body += `<line x1="${pad + i * cell}" y1="${pad}" x2="${pad + i * cell}" y2="${pad + size}" stroke="#b9b6cf" stroke-width="1.5"/><line x1="${pad}" y1="${pad + i * cell}" x2="${pad + size}" y2="${pad + i * cell}" stroke="#b9b6cf" stroke-width="1.5"/>`;
  }
  const at = (r, c, e) => text(pad + c * cell + cell / 2, pad + r * cell + cell / 2 + 2, e, { size: cell * 0.55, weight: 400 });
  body += `<rect x="${pad + start.c * cell + 3}" y="${pad + start.r * cell + 3}" width="${cell - 6}" height="${cell - 6}" rx="8" fill="#e4f6ea"/>`;
  body += at(start.r, start.c, '🦘');
  for (const it of items) body += at(it.r, it.c, it.emoji);
  return svg(size + pad * 2, size + pad * 2, body, 'A grid map');
}

/** Pictures of a growing pattern: steps is an array of cell lists. */
export function growingSteps(steps, cell = 20) {
  // Rows are counted from the top of each step; steps are bottom-aligned so towers grow upward.
  const rowsOf = (cells) => Math.max(...cells.map((p) => p[0])) + 1;
  const maxRows = Math.max(...steps.map(rowsOf));
  let x = 10, body = '';
  steps.forEach((cells, i) => {
    const off = maxRows - rowsOf(cells), maxC = Math.max(...cells.map((p) => p[1]));
    body += cells.map(([r, c]) => `<rect x="${x + c * cell}" y="${30 + (r + off) * cell}" width="${cell}" height="${cell}" fill="${COLORS.green}" stroke="${INK}" stroke-width="1.8"/>`).join('');
    body += text(x + ((maxC + 1) * cell) / 2, 12, `Step ${i + 1}`, { size: 14 });
    x += (maxC + 1) * cell + 34;
  });
  return svg(x, maxRows * cell + 40, body, 'A growing pattern');
}

/** Digit cards. */
export function cards(digits) {
  const w = 58, h = 76, gap = 16;
  return svg(digits.length * (w + gap) + gap, h + 16, digits.map((d, i) => `<rect x="${gap + i * (w + gap)}" y="8" width="${w}" height="${h}" rx="9" fill="#fff" stroke="${INK}" stroke-width="2.5"/>${text(gap + i * (w + gap) + w / 2, 8 + h / 2, String(d), { size: 36 })}`).join(''), 'Number cards');
}

export function emojiRow(list, size = 44) {
  const gap = size * 1.25;
  return svg(list.length * gap + 16, size + 20, list.map((e, i) => text(8 + gap * i + gap / 2, size / 2 + 12, e, { size, weight: 400 })).join(''), 'Pictures');
}

export function rawSvg(w, h, body, label) { return svg(w, h, body, label); }
export { poly as polygon, INK };

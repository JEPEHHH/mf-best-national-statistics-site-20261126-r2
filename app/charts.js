// Small SVG chart library for the phosphor theme. Every chart is drawn from local numbers only,
// carries a labelled axis and a unit, and stays readable at 12px and up.
const C = {
  phos: '#99ffbe',
  phosMid: '#6fe39a',
  phosDim: '#58b881',
  amber: '#ffc46b',
  cyan: '#79e6ff',
  danger: '#ff9576',
  ink: '#03150c',
  line: '#235f3e'
};

function esc(s) {
  return String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

function niceMax(v) {
  if (v <= 0) return 1;
  const mag = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / mag;
  const step = n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10;
  return step * mag;
}

function fmtTick(v) {
  const a = Math.abs(v);
  if (a >= 1000) return (v / 1000).toFixed(a >= 10000 ? 0 : 1).replace(/\.0$/, '') + 'k';
  if (a >= 100) return String(Math.round(v));
  if (a >= 10) return String(Math.round(v * 10) / 10).replace(/\.0$/, '');
  return String(Math.round(v * 100) / 100);
}

// Vertical columns with a value axis, unit label and per-bar value labels.
export function bars(rows, opts = {}) {
  const w = opts.width || 660, h = opts.height || 300;
  const pad = { l: 58, r: 18, t: 34, b: 52 };
  const vals = rows.map(r => r.value);
  const min = opts.zero ? Math.min(0, ...vals) : 0;
  const max = niceMax(Math.max(...vals.map(Math.abs)) * 1.15) || 1;
  const top = opts.zero ? max : max;
  const span = (top - min) || 1;
  const plotW = w - pad.l - pad.r, plotH = h - pad.t - pad.b;
  const step = plotW / rows.length;
  const bw = Math.min(step * 0.58, 62);
  const zeroY = pad.t + plotH * (top - 0) / span;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label || 'Column chart')}">`;
  if (opts.unit) s += `<text class="unit" x="${pad.l - 46}" y="${pad.t - 16}">${esc(opts.unit)}</text>`;
  for (let i = 0; i <= 4; i++) {
    const y = pad.t + plotH * i / 4;
    s += `<line class="grid" x1="${pad.l}" y1="${y.toFixed(1)}" x2="${w - pad.r}" y2="${y.toFixed(1)}"/>`;
    s += `<text class="tick" x="${pad.l - 10}" y="${(y + 4).toFixed(1)}" text-anchor="end">${fmtTick(top - span * i / 4)}</text>`;
  }
  s += `<line class="axis" x1="${pad.l}" y1="${zeroY.toFixed(1)}" x2="${w - pad.r}" y2="${zeroY.toFixed(1)}"/>`;
  rows.forEach((r, i) => {
    const x = pad.l + step * i + (step - bw) / 2;
    const yv = pad.t + plotH * (top - r.value) / span;
    const barTop = Math.min(yv, zeroY), height = Math.max(2, Math.abs(yv - zeroY));
    const color = r.color || opts.color || C.phosMid;
    s += `<rect class="bar" x="${x.toFixed(1)}" y="${barTop.toFixed(1)}" width="${bw.toFixed(1)}" height="${height.toFixed(1)}" rx="2" fill="${color}"><title>${esc(r.label)}: ${esc(r.display ?? r.value)}${opts.unit ? ' ' + esc(opts.unit) : ''}</title></rect>`;
    s += `<text class="vlabel" x="${(x + bw / 2).toFixed(1)}" y="${(barTop - 8).toFixed(1)}" text-anchor="middle">${esc(r.display ?? r.value)}</text>`;
    s += `<text class="xlabel" x="${(x + bw / 2).toFixed(1)}" y="${h - 22}" text-anchor="middle">${esc(r.label)}</text>`;
    if (r.sub) s += `<text class="tick" x="${(x + bw / 2).toFixed(1)}" y="${h - 6}" text-anchor="middle">${esc(r.sub)}</text>`;
  });
  return s + '</svg>';
}

// Line chart with a shaded area, grid, value axis and point labels.
export function trend(rows, opts = {}) {
  const w = opts.width || 660, h = opts.height || 300;
  const pad = { l: 58, r: 24, t: 34, b: 50 };
  const vals = rows.map(r => r.value);
  const min = opts.zero ? Math.min(0, ...vals) : Math.min(...vals) * 0.94;
  const max = Math.max(...vals) * 1.08;
  const plotW = w - pad.l - pad.r, plotH = h - pad.t - pad.b;
  const span = (max - min) || 1;
  const x = i => pad.l + (rows.length === 1 ? plotW / 2 : plotW * i / (rows.length - 1));
  const y = v => pad.t + plotH * (max - v) / span;
  const color = opts.color || C.phos;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label || 'Line chart')}">`;
  if (opts.unit) s += `<text class="unit" x="${pad.l - 46}" y="${pad.t - 16}">${esc(opts.unit)}</text>`;
  for (let i = 0; i <= 4; i++) {
    const yy = pad.t + plotH * i / 4;
    s += `<line class="grid" x1="${pad.l}" y1="${yy.toFixed(1)}" x2="${w - pad.r}" y2="${yy.toFixed(1)}"/>`;
    s += `<text class="tick" x="${pad.l - 10}" y="${(yy + 4).toFixed(1)}" text-anchor="end">${fmtTick(max - span * i / 4)}</text>`;
  }
  const pts = rows.map((r, i) => `${x(i).toFixed(1)},${y(r.value).toFixed(1)}`).join(' ');
  s += `<polygon points="${pad.l},${pad.t + plotH} ${pts} ${x(rows.length - 1)},${pad.t + plotH}" fill="${color}" opacity=".12"/>`;
  s += `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
  rows.forEach((r, i) => {
    s += `<circle cx="${x(i).toFixed(1)}" cy="${y(r.value).toFixed(1)}" r="4.5" fill="#04170d" stroke="${color}" stroke-width="2.5"><title>${esc(r.label)}: ${esc(r.display ?? r.value)}${opts.unit ? ' ' + esc(opts.unit) : ''}</title></circle>`;
    s += `<text class="vlabel" x="${x(i).toFixed(1)}" y="${(y(r.value) - 12).toFixed(1)}" text-anchor="middle">${esc(r.display ?? r.value)}</text>`;
    s += `<text class="xlabel" x="${x(i).toFixed(1)}" y="${h - 20}" text-anchor="middle">${esc(r.label)}</text>`;
  });
  s += `<line class="axis" x1="${pad.l}" y1="${pad.t + plotH}" x2="${w - pad.r}" y2="${pad.t + plotH}"/>`;
  return s + '</svg>';
}

// Horizontal ranked bars with labels and values on one baseline grid.
export function ranked(rows, opts = {}) {
  const w = opts.width || 560, rowH = 36, h = rows.length * rowH + 22;
  const labelW = opts.labelW || 155;
  const gutter = 92;
  const max = Math.max(...rows.map(r => r.value)) || 1;
  let s = `<svg class="chart" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(opts.label || 'Ranked bars')}">`;
  rows.forEach((r, i) => {
    const y = 6 + i * rowH;
    const len = (w - labelW - gutter) * r.value / max;
    s += `<text class="xlabel" x="0" y="${y + 21}">${esc(r.label)}</text>`;
    s += `<rect class="bar" x="${labelW}" y="${y + 7}" width="${len.toFixed(1)}" height="17" rx="2" fill="${r.color || opts.color || C.phosMid}"><title>${esc(r.label)}: ${esc(r.display ?? r.value)}</title></rect>`;
    s += `<text class="vlabel" x="${(labelW + len + 9).toFixed(1)}" y="${y + 21}">${esc(r.display ?? r.value)}</text>`;
  });
  return s + '</svg>';
}

// Donut whose legend lives in the markup beside it, so every slice is labelled in text.
export function donut(rows, opts = {}) {
  const size = opts.size || 236, r = size * 0.37, cx = size / 2, cy = size / 2;
  const stroke = r * 0.46;
  let a = -Math.PI / 2;
  let s = `<svg class="chart" viewBox="0 0 ${size} ${size}" style="max-width:${size}px" role="img" aria-label="${esc(opts.label || 'Donut chart')}">`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#0f2a1c" stroke-width="${stroke.toFixed(1)}"/>`;
  rows.forEach(row => {
    const ang = Math.PI * 2 * row.value / 100;
    const gap = 0.012;
    const x1 = cx + r * Math.cos(a + gap), y1 = cy + r * Math.sin(a + gap);
    a += ang;
    const x2 = cx + r * Math.cos(a - gap), y2 = cy + r * Math.sin(a - gap);
    const large = ang > Math.PI ? 1 : 0;
    s += `<path d="M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 ${large} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}" fill="none" stroke="${row.color || C.phosMid}" stroke-width="${stroke.toFixed(1)}" stroke-linecap="butt"><title>${esc(row.label)}: ${esc(row.value)}${opts.suffix || '%'}</title></path>`;
  });
  s += `<text x="${cx}" y="${cy + 2}" text-anchor="middle" font-size="26" font-weight="800" fill="${C.phos}">${esc(opts.center || '')}</text>`;
  s += `<text x="${cx}" y="${cy + 22}" text-anchor="middle" font-size="11.5" fill="#a8cfb8">${esc(opts.centerLabel || '')}</text>`;
  return s + '</svg>';
}

export const palette = C;

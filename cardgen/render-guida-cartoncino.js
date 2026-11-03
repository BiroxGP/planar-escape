const fs = require('fs'); const path = require('path'); const { chromium } = require('playwright');
const W = 1700, H = 1320; let s = '';
const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const T = (x, y, t, sz, fill, o = {}) => `<text x="${x}" y="${y}" font-size="${sz}" fill="${fill}" text-anchor="${o.a || 'start'}" font-family="${o.f || 'Cinzel,serif'}" font-weight="${o.w || 700}" ${o.i ? 'font-style="italic"' : ''}>${esc(t)}</text>`;
const R = (x, y, w, h, fill, stroke, sw = 1.5, o = {}) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r ?? 2}" fill="${fill}" stroke="${stroke || 'none'}" stroke-width="${sw}" ${o.dash ? `stroke-dasharray="${o.dash}"` : ''}/>`;
const GOLD = '#e7c988', BG = '#0b1030', SER = 'Source Serif 4,serif';
const note = (x, y, t, sz = 17, fill = '#e6dbc8', o = {}) => T(x, y, t, sz, fill, { f: SER, w: 500, ...o });
s += `<defs><marker id="ar" markerWidth="12" markerHeight="12" refX="8" refY="6" orient="auto"><path d="M0,0 L12,6 L0,12 z" fill="${GOLD}"/></marker></defs>`;
s += R(0, 0, W, H, BG, null, 0, { r: 0 });
s += T(W / 2, 52, 'TABELLONE SU CARTONCINO DA 3 MM: TRE COLONNE CHE SI PIEGANO A META\'', 32, GOLD, { a: 'middle' });
const arrow = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${GOLD}" stroke-width="3" marker-end="url(#ar)"/>`;

// ---------- 1) TAGLIA LA CARTA ----------
const k = 0.72, ox = 60, oy = 140;
s += T(ox, 100, '1 · TAGLIA LA CARTA FOTOGRAFICA', 24, GOLD);
const col = [0, 196, 392], row = [0, 283]; let n = 0;
for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
  const x = ox + col[c] * k, y = oy + row[r] * k, w = 210 * k, h = 297 * k;
  s += R(x, y, w, h, (r + c) % 2 ? '#1d2550' : '#262f63', '#8f93a3', 2);
  s += T(x + w / 2, y + h / 2 + 18, String(++n), 54, 'rgba(255,255,255,.35)', { a: 'middle' });
}
const strip = (x0, y0, w0, h0) => R(ox + x0 * k, oy + y0 * k, w0 * k, h0 * k, '#e24b4b', '#ff8a8a', 1, { r: 0 });
for (let r = 0; r < 2; r++) { const y0 = row[r]; s += strip(203, y0, 7, 297) + strip(196, y0, 7, 297) + strip(399, y0, 7, 297) + strip(392, y0, 7, 297); }
for (let c = 0; c < 3; c++) { const x0 = col[c]; s += strip(x0, 290, 210, 7) + strip(x0, 283, 210, 7); }
[203, 399].forEach(x => { s += `<line x1="${ox + x * k}" y1="${oy - 8}" x2="${ox + x * k}" y2="${oy + 580 * k + 8}" stroke="#fff" stroke-width="2" stroke-dasharray="7 5"/>`; });
s += `<line x1="${ox - 8}" y1="${oy + 290 * k}" x2="${ox + 602 * k + 8}" y2="${oy + 290 * k}" stroke="#fff" stroke-width="2" stroke-dasharray="7 5"/>`;
const ty = oy + 580 * k;
s += note(ox, ty + 40, 'Taglia SULLE linee tratteggiate e butta le strisce rosse (7 mm per lato). Niente rifilo ai bordi esterni.');
s += note(ox, ty + 66, 'Dopo il taglio: colonne da 203 · 196 · 203 mm, righe da 290 mm.', 17, GOLD, { w: 600 });
s += note(ox, ty + 92, 'Fogli 1-2-3 sopra · 4-5-6 sotto. Le tre colonne (1+4, 2+5, 3+6) restano separate.');

// ---------- 2) CERNIERA (SEZIONE) ----------
const bx = 700;
s += T(bx, 100, '2 · LA CERNIERA SUL TRATTO ORIZZONTALE', 24, GOLD);
s += note(bx, 128, 'Solo al centro di ogni colonna (dove i fogli 1/4, 2/5, 3/6 si toccano): sezione laterale', 17, '#cdbf9c', { i: 1 });
const u = 14, y0 = 240, bt = 3 * u, bw = 300, gap = 7 * u, px = bx + 60;
const gx0 = px + bw, gx1 = gx0 + gap;
s += R(px, y0, bw, bt, '#8a7a5c', '#d8caa6', 1.5) + R(gx1, y0, bw, bt, '#8a7a5c', '#d8caa6', 1.5);
s += T(px + bw / 2, y0 + bt / 2 + 6, 'cartoncino 3 mm', 17, '#2b2420', { a: 'middle', f: SER, w: 700 });
s += T(gx1 + bw / 2, y0 + bt / 2 + 6, 'cartoncino 3 mm', 17, '#2b2420', { a: 'middle', f: SER, w: 700 });
// nastro sotto
s += R(gx0 - 130, y0 + bt, gap + 260, 8, GOLD, '#b8874a', 1) + note((gx0 + gx1) / 2, y0 + bt + 36, 'nastro telato sul retro, largo 5 cm', 16, GOLD, { a: 'middle', w: 600 });
// carta
const pp = 5; const ovr = 3.5 * u;
s += R(px, y0 - pp, bw + ovr, pp, '#6f7bb5', null, 0, { r: 0 }) + R(gx1 - ovr, y0 - pp, bw + ovr, pp, '#7d8bd0', null, 0, { r: 0 });
s += note(px + 90, y0 - 18, 'carta fotografica (stampa)', 15, '#9aa6e0', { a: 'middle', w: 600 });
// quote
s += `<line x1="${gx0}" y1="${y0 - 40}" x2="${gx1}" y2="${y0 - 40}" stroke="#fff" stroke-width="2"/><line x1="${gx0}" y1="${y0 - 48}" x2="${gx0}" y2="${y0 - 32}" stroke="#fff" stroke-width="2"/><line x1="${gx1}" y1="${y0 - 48}" x2="${gx1}" y2="${y0 - 32}" stroke="#fff" stroke-width="2"/>`;
s += note((gx0 + gx1) / 2, y0 - 52, 'spazio 7 mm', 17, '#fff', { a: 'middle', w: 700 });
s += `<line x1="${gx0 - 2}" y1="${y0 + bt + 62}" x2="${gx0 - 2}" y2="${y0 + bt + 62}" stroke="#fff"/>`;
s += note(px + bw / 2, y0 + bt + 100, 'Il cartoncino è 3,5 mm PIÙ CORTO della carta sul lato della cerniera:', 16, '#e6dbc8', { a: 'middle' });
s += note(px + bw / 2, y0 + bt + 122, 'la carta sporge di 3,5 mm e le due carte si toccano a metà dello spazio.', 16, '#e6dbc8', { a: 'middle' });
s += note(px + bw / 2, y0 + bt + 144, 'Lì si incolla sull\'adesivo del nastro: così non resta colla in vista.', 16, '#ffd98a', { a: 'middle', w: 600 });
// chiuso
const cx = 1490, cy = 215;
s += T(cx, 160, 'Piegato (faccia dentro)', 18, GOLD, { f: SER, w: 600 });
s += R(cx, cy, 190, bt, '#8a7a5c', '#d8caa6', 1.5) + R(cx, cy + 2 * bt + 6, 190, bt, '#8a7a5c', '#d8caa6', 1.5);
s += R(cx, cy + bt, 190, 5, '#7d8bd0', null, 0, { r: 0 }) + R(cx, cy + 2 * bt + 1, 190, 5, '#6f7bb5', null, 0, { r: 0 });
s += `<path d="M ${cx} ${cy + bt + 10} L ${cx - 24} ${cy + bt + 10} L ${cx - 24} ${cy - 0} " fill="none" stroke="${GOLD}" stroke-width="7"/>`;
s += `<path d="M ${cx - 24} ${cy + bt / 2} L ${cx - 24} ${cy + 3 * bt + 6} L ${cx} ${cy + 3 * bt + 6}" fill="none" stroke="${GOLD}" stroke-width="7"/>`;
s += note(cx + 95, cy + 3 * bt + 40, 'il nastro avvolge il bordo', 15, GOLD, { a: 'middle', w: 600 });
s += note(cx + 95, cy + 3 * bt + 62, '(7 mm = 2 × spessore)', 15, '#cdbf9c', { a: 'middle' });

// passi
const steps = [
  'a. Taglia i cartoncini come la carta, ma 3,5 mm più corti sul lato della cerniera (il lato verso il centro del tabellone).',
  'b. Per ogni colonna: stendi una striscia di nastro telato (5 cm), adesivo in su, lunga quanto la colonna.',
  'c. Appoggia i due cartoncini sul nastro, RETRO in basso, con 7 mm fra i due (spaziatore: 2 strisce di cartoncino da 3 mm, poi toglile).',
  'd. Incolla le due carte sui cartoncini a faccia in su: ognuna sporge 3,5 mm nello spazio e si attacca al nastro. Premi bene.',
];
steps.forEach((t, i) => { s += note(bx, 470 + i * 28, t, 16); });

// ---------- 3) CHIUDI ----------
const cy3 = 780;
s += T(60, cy3 - 24, '3 · CHIUDI: ogni colonna si piega a metà, faccia dentro', 24, GOLD);
const u3 = 0.42;
// aperto: tre colonne affiancate
const cw = [203, 196, 203]; let xx = 60;
const colsX = [];
for (let c = 0; c < 3; c++) {
  colsX.push(xx);
  s += R(xx, cy3, cw[c] * u3, 286.5 * u3, c % 2 ? '#1d2550' : '#262f63', '#8f93a3', 1.5, { r: 1 });
  s += R(xx, cy3 + 286.5 * u3 + 7 * u3, cw[c] * u3, 286.5 * u3, c % 2 ? '#1d2550' : '#262f63', '#8f93a3', 1.5, { r: 1 });
  s += `<line x1="${xx}" y1="${cy3 + 286.5 * u3 + 3.5 * u3}" x2="${xx + cw[c] * u3}" y2="${cy3 + 286.5 * u3 + 3.5 * u3}" stroke="#7fd6ff" stroke-width="2.5" stroke-dasharray="6 4"/>`;
  xx += cw[c] * u3 + 2;
}
s += note(60, cy3 + 2 * 286.5 * u3 + 34, 'Aperto: le tre colonne si affiancano a filo,', 17, GOLD, { w: 600 });
s += note(60, cy3 + 2 * 286.5 * u3 + 58, 'senza spazio fra loro (rigide, restano ferme)', 17, GOLD, { w: 600 });
s += note(60, cy3 + 2 * 286.5 * u3 + 82, '· azzurro = cerniera a metà altezza', 15, '#7fd6ff');
// freccia e piegato
const fx = 60 + (203 + 196 + 203) * u3 + 90;
s += arrow(fx - 70, cy3 + 286.5 * u3, fx - 8, cy3 + 286.5 * u3);
let px3 = fx;
for (let c = 0; c < 3; c++) {
  s += R(px3, cy3 + 286.5 * u3 / 2, cw[c] * u3, 286.5 * u3, c % 2 ? '#1d2550' : '#262f63', '#8f93a3', 1.5, { r: 1 });
  s += R(px3 + 4, cy3 + 286.5 * u3 / 2 + 4, cw[c] * u3 - 8, 286.5 * u3 - 8, 'rgba(255,255,255,.18)', '#fff', 1.5, { r: 2, dash: '5 4' });
  s += T(px3 + cw[c] * u3 / 2, cy3 + 286.5 * u3 + 6, 'retro', 15, '#fff', { a: 'middle', f: SER, i: 1 });
  px3 += cw[c] * u3 + 14;
}
s += T(fx + 120, cy3 + 286.5 * u3 / 2 + 286.5 * u3 + 34, 'Tre mezze colonne', 18, GOLD, { f: SER, w: 600 });
s += note(fx, cy3 + 286.5 * u3 / 2 + 286.5 * u3 + 58, 'ognuna 20 × 29 cm, spessa circa 7 mm: si impilano in 3 e vanno in una scatola', 15, '#cdbf9c');
const ny = cy3 + 2 * 286.5 * u3 + 170;
['Perché così: con cartoncino da 3 mm, piegare a tre colonne (come avevo pensato) non funziona, perché la seconda piega avvolge due spessori e servirebbero spazi di 12 mm sulla mappa.', 'Qui ogni cerniera avvolge un solo cartoncino: lo spazio da 7 mm (2 × 3 mm + la carta) basta e si copre con la carta stessa. Le carte a cavallo (3, 8, 13) poggiano su uno spazio di 7 mm: reggono.', 'Il tabellone resta tre pezzi che si affiancano sul tavolo; le giunzioni verticali (a 203 e 399 mm) sono a filo e non hanno bisogno di nastro.'].forEach((t, i) => { s += note(60, ny + i * 28, '• ' + t, 16); });
const html = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Source+Serif+4:ital,wght@0,500;0,600;0,700;1,500&display=swap" rel="stylesheet"></head><body style="margin:0;background:${BG}"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${s}</svg></body></html>`;
(async () => {
  const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM, args: ['--allow-file-access-from-files'] });
  const p = await b.newPage({ viewport: { width: W, height: H } });
  const tmp = path.join(path.dirname(process.argv[2]), '_gc.html'); fs.writeFileSync(tmp, html);
  await p.goto('file:///' + tmp.split('\\').join('/')); await p.waitForTimeout(2500);
  await p.screenshot({ path: process.argv[2] }); await b.close(); console.log('ok');
})();

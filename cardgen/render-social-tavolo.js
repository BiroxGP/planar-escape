// Carosello Instagram 4:5 (1080x1350) da UNA foto del tavolo allestito (tabellone, mazzi, schede, spell).
// La foto NON sta nel repo (e' dell'utente). Uso: node render-social-tavolo.js <foto> [cartella_output]
//   -> <output>/tv_1.jpg ... tv_4.jpg
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const F = path.resolve(process.argv[2] || '');
const OUT = path.resolve(process.argv[3] || path.join(__dirname, '..', 'cards_final', 'social_tavolo'));
if (!fs.existsSync(F)) { console.error('Uso: node render-social-tavolo.js <foto> [output]'); process.exit(1); }
fs.mkdirSync(OUT, { recursive: true });

// Ogni slide: un riquadro (box) nel 1080x1350 e il ritaglio della foto (frazioni 0..1: x0,y0,w,h) con lo stesso rapporto del riquadro.
// I punti di interesse (pt) sono frazioni della FOTO INTERA.
const SLIDES_IG = [
  { file: 'tv_1', title: ['36 PIANI.', 'UN SOLO PORTALE.'], sub: 'Planar Escape · gioco da tavolo cooperativo',
    box: { x: 40, y: 330, w: 1000, h: 702 }, crop: { x0: 0, y0: 0, w: 1, h: 1 }, labels: [], handleY: 1180, cta: false, hook: true },
  { file: 'tv_2', title: ['IL TABELLONE'], sub: '',
    box: { x: 60, y: 190, w: 960, h: 925 }, crop: { x0: 0.0, y0: 0.150, w: 0.585, h: 0.790 },
    labels: [
      { t: 'I mazzi degli Incontri', pt: [0.15, 0.335] },
      { t: 'Il percorso dei salti', pt: [0.475, 0.50] },
      { t: 'La mappa dei 36 piani', pt: [0.22, 0.755] },
    ], handleY: 1318, cta: false },
  { file: 'tv_3', title: ['IL TUO GRUPPO'], sub: '',
    box: { x: 140, y: 180, w: 800, h: 960 }, crop: { x0: 0.54, y0: 0.168, w: 0.46, h: 0.786 },
    labels: [
      { t: 'Sei dadi, sei caratteristiche per eroe', pt: [0.80, 0.285] },
      { t: 'Le carte spell', pt: [0.84, 0.395] },
    ], handleY: 1318, cta: false },
  { file: 'tv_4', title: ['IL PERCORSO DEI SALTI'], sub: '',
    box: { x: 50, y: 190, w: 440, h: 1010 }, crop: { x0: 0.365, y0: 0.265, w: 0.205, h: 0.62 },
    labels: [], side: [
      'Ogni Incontro risolto',
      'va nella sua casella.',
      '',
      '5°, 10°, 15° salto:',
      'si sale di livello.',
      '',
      '16° salto: nuovo giro,',
      'arriva il mazzo Epico.',
    ], handleY: 1272, cta: true },
];

// TikTok 9:16 (1080x1920): contenuto tra y~250 e y~1560 (fuori dalle fasce coperte dall'interfaccia)
const SLIDES_TT = SLIDES_IG.map(sl => ({ ...sl, file: sl.file.replace('tv_', 'tt_'), H: 1920 }));
Object.assign(SLIDES_TT[0], { hy: 400, box: { x: 40, y: 580, w: 1000, h: 702 }, subY: 1360, handleUnder: true, handleY: null });
Object.assign(SLIDES_TT[1], { titleY: 290, box: { x: 40, y: 350, w: 1000, h: 963 }, handleY: 1540 });
Object.assign(SLIDES_TT[2], { titleY: 290, box: { x: 120, y: 350, w: 840, h: 1008 }, handleY: 1560 });
Object.assign(SLIDES_TT[3], { titleY: 290, box: { x: 50, y: 350, w: 440, h: 1010 }, sideY: 540, handleY: 1540 });
const SLIDES = process.argv[4] === 'tt' ? SLIDES_TT : SLIDES_IG;

const HTML = `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Source+Serif+4:ital,wght@1,500&display=swap" rel="stylesheet">
</head><body><canvas id="c"></canvas><img id="f" src="${pathToFileURL(F).href}"></body></html>`;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM, args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage();
  const tmp = path.join(__dirname, '_social_tv.html');
  fs.writeFileSync(tmp, HTML);
  await page.goto(pathToFileURL(tmp).href);
  await page.waitForFunction(() => { const i = document.getElementById('f'); return i.complete && i.naturalWidth > 0; });
  await page.evaluate(async () => { await document.fonts.load('700 80px Cinzel'); await document.fonts.load('600 30px Cinzel'); await document.fonts.load('italic 500 30px "Source Serif 4"'); });
  for (const sl of SLIDES) {
    const b64 = await page.evaluate(async (sl) => {
      const img = document.getElementById('f'), c = document.getElementById('c');
      const W = 1080, H = sl.H || 1350; c.width = W; c.height = H;
      const x = c.getContext('2d');
      const gold = '#e7c988', cream = '#fbf4e3';
      let g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#151b3a'); g.addColorStop(1, '#070918'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      const iw = img.naturalWidth, ih = img.naturalHeight, b = sl.box, cr = sl.crop;
      const sx = cr.x0 * iw, sy = cr.y0 * ih, sw = cr.w * iw, sh = sw * b.h / b.w;
      x.save(); x.beginPath(); x.roundRect(b.x, b.y, b.w, b.h, 18); x.clip();
      x.imageSmoothingQuality = 'high';
      x.filter = 'brightness(1.04) contrast(1.08) saturate(1.12)';
      x.drawImage(img, sx, sy, sw, sh, b.x, b.y, b.w, b.h);
      x.filter = 'none'; x.restore();
      x.strokeStyle = gold; x.lineWidth = 4; x.beginPath(); x.roundRect(b.x, b.y, b.w, b.h, 18); x.stroke();
      const sc = b.w / sw;
      const toC = ([fx, fy]) => [b.x + (fx * iw - sx) * sc, b.y + (fy * ih - sy) * sc];
      x.textAlign = 'center'; x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 12;
      if (sl.hook) {
        x.fillStyle = cream; x.font = '700 84px Cinzel'; x.fillText(sl.title[0], W / 2, sl.hy || 150);
        x.fillStyle = gold; x.fillText(sl.title[1], W / 2, (sl.hy || 150) + 100);
        x.fillStyle = '#efe4cb'; x.font = 'italic 500 38px "Source Serif 4"'; x.fillText(sl.sub, W / 2, sl.subY || 1100);
        if (sl.handleUnder) { x.fillStyle = cream; x.font = '700 40px Cinzel'; x.fillText('@planar.escape', W / 2, sl.subY + 80); }
      } else {
        x.fillStyle = gold; x.font = '700 ' + (sl.title[0].length > 20 ? 54 : 62) + 'px Cinzel'; x.fillText(sl.title[0], W / 2, sl.titleY || 110);
        if (sl.sub) { x.fillStyle = cream; x.font = '600 34px Cinzel'; x.fillText(sl.sub, W / 2, 1196 + (sl.file === 'tv_2' ? 0 : 0)); }
      }
      x.shadowBlur = 0; x.shadowColor = 'transparent';
      // marcatori numerati sulla foto + legenda sotto
      sl.labels.forEach((l, i) => {
        const [tx, ty] = toC(l.pt);
        x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 10;
        x.fillStyle = gold; x.beginPath(); x.arc(tx, ty, 26, 0, 7); x.fill();
        x.shadowBlur = 0; x.strokeStyle = '#0a0d1c'; x.lineWidth = 4; x.beginPath(); x.arc(tx, ty, 26, 0, 7); x.stroke();
        x.fillStyle = '#12162e'; x.font = '700 32px Cinzel'; x.textAlign = 'center'; x.fillText(String(i + 1), tx, ty + 11);
        x.fillStyle = gold; x.textAlign = 'left'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 8;
        const yy = b.y + b.h + 56 + i * 42;
        x.font = '700 32px Cinzel'; x.fillText(String(i + 1), 150, yy);
        x.fillStyle = cream; x.font = '600 32px Cinzel'; x.fillText(l.t, 200, yy);
        x.textAlign = 'center'; x.shadowBlur = 0; x.shadowColor = 'transparent';
      });
      // testo laterale (slide percorso)
      if (sl.side) {
        x.textAlign = 'left'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 8;
        x.fillStyle = cream; x.font = '600 38px Cinzel';
        let yy = sl.sideY || 330;
        sl.side.forEach(t => { if (t) { x.fillText(t, 530, yy); yy += 52; } else yy += 40; });
        x.shadowBlur = 0; x.shadowColor = 'transparent'; x.textAlign = 'center';
      }
      x.shadowColor = 'rgba(0,0,0,.85)'; x.shadowBlur = 10;
      x.fillStyle = cream; x.font = '700 40px Cinzel'; if (sl.handleY) x.fillText('@planar.escape', W / 2, sl.handleY);
      if (sl.cta) { x.fillStyle = gold; x.font = 'italic 500 34px "Source Serif 4"'; x.fillText('la demo giocabile è nel link in bio', W / 2, sl.handleY + 50); }
      return c.toDataURL('image/jpeg', 0.93).split(',')[1];
    }, sl);
    fs.writeFileSync(path.join(OUT, sl.file + '.jpg'), Buffer.from(b64, 'base64'));
    console.log('OK', sl.file);
  }
  await browser.close();
  fs.unlinkSync(tmp);
  console.log('Fatto in ' + OUT);
})();

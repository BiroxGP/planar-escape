// Carosello Instagram 4:5 (1080x1350) della partita a puntate giocata dai follower ("Salto I": Fucina -> Fuoco).
// Usa le illustrazioni in assets/cards_raw. Uso: node render-social-salto.js [cartella_output]
//   -> <output>/s1_1.jpg ... s1_7.jpg (Instagram) e <output>/tiktok/tt1_1.jpg ... (1080x1920)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const OUT = path.resolve(process.argv[2] || path.join(ROOT, 'cards_final', 'social_salto1'));
fs.mkdirSync(OUT, { recursive: true });
const art = (n) => pathToFileURL(path.join(ROOT, 'assets', 'cards_raw', n + '.jpg')).href;

// immagine che riempie un riquadro; pos = parte dell'illustrazione da tenere al centro
const img = (n, style, pos = '50% 50%') => `<img src="${art(n)}" style="position:absolute;object-fit:cover;object-position:${pos};${style}">`;
const full = (n, pos) => img(n, 'left:0;top:0;width:1080px;height:1350px', pos);
const shade = (css) => `<div style="position:absolute;left:0;top:0;width:1080px;height:1350px;background:${css}"></div>`;
const text = (top, html) => `<div class="t" style="top:${top}px">${html}</div>`;

const hero = (n, x, y, name, motto) =>
  img(n, `left:${x}px;top:${y}px;width:540px;height:600px`, '50% 8%') +
  `<div style="position:absolute;left:${x}px;top:${y + 420}px;width:540px;height:180px;background:linear-gradient(transparent,rgba(5,6,16,.96) 70%)"></div>` +
  `<div class="t" style="left:${x}px;width:540px;top:${y + 488}px"><div class="h" style="font-size:42px">${name}</div><div class="i" style="font-size:32px">${motto}</div></div>`;

const BIO = 'Salta anche tu: la demo gratuita è nel link in bio';

const choice = (y, letter, title, desc) =>
  `<div style="position:absolute;left:400px;top:${y}px;width:680px;height:450px;display:flex;flex-direction:column;justify-content:center;align-items:center">
    <div class="h g" style="font-size:46px">${letter} · ${title}</div><div class="i" style="font-size:36px;margin-top:22px">${desc}</div></div>`;

const SLIDES = [
  // 1 - copertina
  img('portale_gruppo', 'left:0;top:200px;width:1080px;height:900px', '34% 50%') +
    shade('linear-gradient(#070918 14%,rgba(7,9,24,0) 30%,rgba(7,9,24,0) 62%,#070918 80%)') +
    text(70, `<div class="k">PLANAR ESCAPE · SALTO I</div><div class="h" style="font-size:78px;margin-top:18px">QUATTRO EROI.<br><span class="g">UN SOLO PORTALE.</span></div>`) +
    text(1070, `<div class="i" style="font-size:46px">Il loro destino è nelle tue mani.</div><div class="h" style="font-size:46px;margin-top:16px">SE CADONO, CADONO.</div>`),
  // 2 - il party
  text(34, `<div class="h g" style="font-size:66px">I PERDUTI</div>`) +
    hero('guerriero', 0, 150, 'IL GUERRIERO', 'non arretra mai') +
    hero('ladro', 540, 150, 'IL LADRO', 'vive nell’ombra') +
    hero('mago', 0, 750, 'IL MAGO', 'custodisce un solo Dardo') +
    hero('chierico', 540, 750, 'IL CHIERICO', 'è l’ultima luce'),
  // 3 - la fucina
  img('fucina_dei', 'left:0;top:0;width:1080px;height:860px', '58% 50%') +
    shade('linear-gradient(rgba(7,9,24,0) 40%,#070918 63%)') +
    img('o_spadafiamm', 'left:730px;top:300px;width:300px;height:447px;border:4px solid #e7c988;border-radius:18px;box-shadow:0 0 70px rgba(255,120,30,.75);transform:rotate(5deg)') +
    text(830, `<div class="h g" style="font-size:66px">LA SPADA RINASCE</div>
      <div class="i" style="font-size:38px;margin-top:24px">Il guardiano di ferro è caduto, a caro prezzo.<br>Nel fuoco degli dei, la lama del Guerriero<br>è stata temprata.</div>
      <div class="m">4 DANNI A OGNI COLPO. PER SEMPRE.</div>`),
  // 4 - il salto nel fuoco
  img('fuoco', 'left:0;top:0;width:1080px;height:940px', '50% 50%') +
    shade('linear-gradient(rgba(7,9,24,.75) 0%,rgba(7,9,24,0) 24%,rgba(7,9,24,0) 46%,#070918 70%)') +
    text(70, `<div class="h" style="font-size:68px">IL PORTALE<br><span class="g">VI INGOIA</span></div>`) +
    text(930, `<div class="i" style="font-size:40px">Riaprite gli occhi: cielo di cenere,<br>terra spaccata, fiumi di lava.<br>Il Guerriero regge. Gli altri no.</div>
      <div class="m red">LADRO, MAGO E CHIERICO: −1 PUNTO VITA</div>`),
  // 5 - il custode
  img('el_custode', 'left:0;top:170px;width:1080px;height:1180px', '50% 0%') +
    shade('linear-gradient(#070918 11%,rgba(7,9,24,0) 24%,rgba(7,9,24,0) 56%,rgba(7,9,24,.97) 76%)') +
    text(64, `<div class="h" style="font-size:70px">IL CUSTODE<br><span class="g">SI DESTA</span></div>`) +
    text(1030, `<div class="i" style="font-size:42px">Un colosso di pietra e brace si alza<br>davanti al passaggio. Nessuno va oltre.</div>
      <div class="m red">NEMICO DI VALORE 3</div>`),
  // 6 - la scelta (tre fasce: illustrazione a sinistra, testo a destra)
  img('mago', 'left:0;top:0;width:400px;height:450px', '50% 10%') +
    img('guerriero', 'left:0;top:450px;width:400px;height:450px', '50% 10%') +
    img('ladro', 'left:0;top:900px;width:200px;height:450px', '50% 0%') +
    img('chierico', 'left:200px;top:900px;width:200px;height:450px', '50% 0%') +
    choice(0, 'A', 'SCATENA<br>IL DARDO', 'Il colosso crolla subito.<br>Ma il Dardo si spegne<br>fino al prossimo riposo.') +
    choice(450, 'B', 'FIDATI<br>DELL’ACCIAIO', 'Tutti addosso al Custode.<br>Il Dardo resta, ma il Mago<br>resta a 1 Punto Vita.') +
    choice(900, 'C', 'OMBRA<br>E LUCE', 'Il Ladro colpisce dall’ombra.<br>Il Chierico cura il Mago: +2.<br>Ma la cura si consuma.') +
    [450, 900].map((y) => `<div style="position:absolute;left:0;top:${y - 3}px;width:1080px;height:6px;background:#e7c988"></div>`).join(''),
  // 7 - scegli
  full('et_portale', '50% 50%') +
    shade('radial-gradient(ellipse at 50% 48%,rgba(7,9,24,.35),rgba(7,9,24,.92) 82%)') +
    text(250, `<div class="h" style="font-size:170px">A, B <span style="font-size:80px" class="g">o</span> C?</div>`) +
    text(640, `<div class="h g" style="font-size:54px">SCEGLI NEI COMMENTI</div>
      <div class="i" style="font-size:44px;margin-top:26px">Domani si tirano i dadi.<br>Quello che esce, resta.</div>`) +
    text(1110, `<div class="h" style="font-size:42px">@planar.escape</div><div class="i g" style="font-size:36px;margin-top:14px">${BIO}</div>`),
];

const page = (body) => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;900&family=Source+Serif+4:ital,wght@1,500&display=swap" rel="stylesheet">
<style>
body{margin:0;width:1080px;height:1350px;overflow:hidden;position:relative;background:#070918;color:#fbf4e3;text-align:center}
.t{position:absolute;left:0;width:1080px;text-shadow:0 3px 14px #000,0 0 30px rgba(0,0,0,.85)}
.h{font:900 60px/1.14 Cinzel,serif}
.i{font:italic 500 40px/1.3 'Source Serif 4',serif}
.k{font:600 32px Cinzel,serif;color:#e7c988;letter-spacing:6px}
.g{color:#e7c988}
.m{display:inline-block;margin-top:30px;padding:14px 30px;border:3px solid #e7c988;border-radius:12px;background:rgba(7,9,24,.85);font:700 34px Cinzel,serif;color:#e7c988}
.m.red{border-color:#ff7a45;color:#ffb08a}
</style></head><body>${body}</body></html>`;

// TikTok 9:16: la stessa slide, alzata per lasciare libero il fondo (didascalia dell'app), sopra la sua copia sfocata
const tall = (src) => `<!doctype html><html><body style="margin:0;width:1080px;height:1920px;overflow:hidden;position:relative;background:#070918">
<img src="${src}" style="position:absolute;left:-228px;top:0;width:1536px;height:1920px;filter:blur(90px) brightness(.4)">
<img src="${src}" style="position:absolute;left:0;top:170px;width:1080px;height:1350px;-webkit-mask-image:linear-gradient(transparent,#000 4%,#000 96%,transparent)">
</body></html>`;

(async () => {
  fs.mkdirSync(path.join(OUT, 'tiktok'), { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM, args: ['--allow-file-access-from-files'] });
  const p = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  const tmp = path.join(__dirname, '_social_salto.html');
  for (let i = 0; i < SLIDES.length; i++) {
    fs.writeFileSync(tmp, page(SLIDES[i]));
    await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
    await p.evaluate(async () => {
      await Promise.all(['900 60px Cinzel', '700 34px Cinzel', '600 32px Cinzel', 'italic 500 40px "Source Serif 4"'].map((f) => document.fonts.load(f)));
      await document.fonts.ready;
    });
    await p.screenshot({ path: path.join(OUT, 's1_' + (i + 1) + '.jpg'), type: 'jpeg', quality: 93 });
    // su TikTok il link in bio non è sempre disponibile: scrivi l'indirizzo sulla slide
    let src = path.join(OUT, 's1_' + (i + 1) + '.jpg');
    if (SLIDES[i].includes(BIO)) {
      await p.evaluate(([a, b]) => { document.body.innerHTML = document.body.innerHTML.replace(a, b); }, [BIO, 'Salta anche tu: planar-escape.vercel.app']);
      src = path.join(OUT, 'tiktok', '_src.jpg');
      await p.screenshot({ path: src, type: 'jpeg', quality: 95 });
    }
    await p.setViewportSize({ width: 1080, height: 1920 });
    fs.writeFileSync(tmp, tall(pathToFileURL(src).href));
    await p.goto(pathToFileURL(tmp).href, { waitUntil: 'load' });
    await p.screenshot({ path: path.join(OUT, 'tiktok', 'tt1_' + (i + 1) + '.jpg'), type: 'jpeg', quality: 93 });
    await p.setViewportSize({ width: 1080, height: 1350 });
    fs.rmSync(path.join(OUT, 'tiktok', '_src.jpg'), { force: true });
    console.log('OK s1_' + (i + 1));
  }
  await browser.close();
  fs.unlinkSync(tmp);
})();

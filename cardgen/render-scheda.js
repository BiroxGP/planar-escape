// Scheda di presentazione di Planar Escape per editori e playtester: A4 verticale, una pagina in italiano e una in inglese.
// La foto del tavolo NON sta nel repo (e' dell'utente): si passa da riga di comando.
// Uso: node render-scheda.js <foto_tavolo.jpg> [output.pdf]   (PW_CHROMIUM = percorso di chrome)
//   -> cards_final/altro/scheda_presentazione.pdf (2 pagine) + scheda_it.png / scheda_en.png (anteprime)
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const FOTO = path.resolve(process.argv[2] || '');
const OUT_DIR = path.join(__dirname, '..', 'cards_final', 'altro');
const PDF = path.resolve(process.argv[3] || path.join(OUT_DIR, 'scheda_presentazione.pdf'));
if (!fs.existsSync(FOTO)) { console.error('Uso: node render-scheda.js <foto_tavolo.jpg> [output.pdf]'); process.exit(1); }
fs.mkdirSync(OUT_DIR, { recursive: true });

const TXT = {
  it: {
    band: 'Scheda di presentazione',
    tag: 'Gioco di ruolo da tavolo cooperativo, senza master.',
    sub: '36 piani. Un solo portale. Tornare a casa.',
    blurb: 'Un gruppo di avventurieri sta per essere spazzato via da un nemico troppo forte. All\'ultimo momento, tenendosi per mano, apre un portale e fugge senza sapere dove porti. Da lì ogni salto è un piano a caso e un Incontro da affrontare: l\'unico obiettivo è tornare a casa.',
    factsTitle: 'In breve',
    facts: [
      ['Giocatori', '1–4, anche in solitario'],
      ['Durata', '45–60 minuti'],
      ['Personaggi', '13 classi, un eroe per giocatore'],
      ['Master', 'Nessuno: carte e regole guidano la partita'],
      ['Componenti', 'Tabellone, oltre 250 carte, plance con 6 d6, pedine'],
      ['Stato', 'Prototipo completo e giocabile, demo online'],
    ],
    forTitle: 'Per chi è',
    forList: [
      'Appassionati di giochi di ruolo che non hanno un master',
      'Chi ama i cooperativi d\'avventura e le campagne leggere',
      'Gruppi di amici da 2 a 4, e chi gioca da solo',
    ],
    stepsTitle: 'Come si gioca',
    steps: [
      ['1 · Salto', 'Si pesca un piano a caso, 36 in 6 famiglie.'],
      ['2 · Piano', 'Si applica il suo effetto d\'ingresso.'],
      ['3 · Incontro', 'Prove con un d6 o scontri, dal mazzo di quella famiglia.'],
      ['4 · Cresci', 'Ogni 5 salti si sale di livello. Fino a trovare La Via di Casa.'],
    ],
    strongTitle: 'Perché è diverso',
    strong: [
      ['Senza master.', 'Tutto sta nelle carte: il gioco guida la serata, nessuno deve prepararla.'],
      ['Insieme nel viaggio, da soli nella vittoria.', 'Il gruppo salta unito o si separa. Vince chi torna a casa, anche da solo: serve aiutarsi, ma non tutti devono farcela.'],
      ['Mai la stessa partita.', '36 piani con regole proprie e mazzi di Incontri diversi, un percorso di 15 salti e il mazzo Epico.'],
      ['Sei dadi per eroe.', 'Forza, Intelletto, Destrezza, Punti Vita, Sanità e Anima: la faccia in vista è il valore attuale. Sanità e Anima si incrinano.'],
      ['Giocabile subito.', 'La demo online funziona già: si prova prima ancora di stampare.'],
    ],
    foot1: 'Autore: Gabriele Pieralli · Instagram @planar.escape',
    foot2: 'Demo giocabile: planar-escape.vercel.app/gioco',
  },
  en: {
    band: 'Presentation sheet',
    tag: 'A cooperative tabletop role-playing game, with no game master.',
    sub: '36 planes. One portal. The way home.',
    blurb: 'A party of adventurers is about to be wiped out by an enemy far too strong. At the last moment, hand in hand, they open a portal and flee, with no idea where it leads. From then on every jump is a random plane and an Encounter to face: the only goal is to get home.',
    factsTitle: 'At a glance',
    facts: [
      ['Players', '1–4, solo play included'],
      ['Duration', '45–60 minutes'],
      ['Characters', '13 classes, one hero per player'],
      ['Game master', 'None: cards and rules run the game'],
      ['Components', 'Board, 250+ cards, player boards with 6 d6, markers'],
      ['Status', 'Complete, playable prototype, online demo'],
    ],
    forTitle: 'Who it is for',
    forList: [
      'Role-playing fans who have no game master',
      'Players who like adventure co-ops and light campaigns',
      'Groups of 2 to 4 friends, and solo players',
    ],
    stepsTitle: 'How it plays',
    steps: [
      ['1 · Jump', 'Draw a random plane: 36 of them, in 6 families.'],
      ['2 · Plane', 'Apply its entry effect.'],
      ['3 · Encounter', 'A d6 check or a fight, from that family\'s deck.'],
      ['4 · Grow', 'Every 5 jumps you level up. Until you find The Way Home.'],
    ],
    strongTitle: 'What makes it different',
    strong: [
      ['No game master.', 'It all lives on the cards: the game runs the evening, nobody has to prepare it.'],
      ['Together on the journey, alone in victory.', 'The group jumps together or splits up. Whoever gets home wins, even alone: helping matters, but not everyone has to make it.'],
      ['Never the same game twice.', '36 planes with their own rules and Encounter decks, a 15-jump path and the Epic deck.'],
      ['Six dice per hero.', 'Strength, Intellect, Dexterity, Hit Points, Sanity and Soul: the visible face is the current value. Sanity and Soul can crack.'],
      ['Playable now.', 'The online demo already works: try it before printing anything.'],
    ],
    foot1: 'Designer: Gabriele Pieralli · Instagram @planar.escape',
    foot2: 'Playable demo: planar-escape.vercel.app/gioco',
  },
};

const page = (id, t, foto) => `<div class="sheet" id="${id}">
  <div class="band"><h1>Planar Escape</h1><span>${t.band}</span></div>
  <div class="hero"><img src="${foto}"><div class="shade"></div>
    <div class="herotxt"><div class="tag">${t.tag}</div><div class="sub">${t.sub}</div></div></div>
  <p class="blurb">${t.blurb}</p>
  <div class="cols">
    <div class="col">
      <section class="blk"><h2>${t.factsTitle}</h2><table class="facts">${t.facts.map(f => `<tr><td class="k">${f[0]}</td><td>${f[1]}</td></tr>`).join('')}</table></section>
      <section class="blk"><h2>${t.forTitle}</h2><ul>${t.forList.map(x => `<li>${x}</li>`).join('')}</ul></section>
    </div>
    <div class="col">
      <section class="blk big"><h2>${t.strongTitle}</h2>${t.strong.map(s => `<p><b>${s[0]}</b> ${s[1]}</p>`).join('')}</section>
    </div>
  </div>
  <section class="blk steps"><h2>${t.stepsTitle}</h2><div class="sg">${t.steps.map(s => `<p><b>${s[0]}.</b> ${s[1]}</p>`).join('')}</div></section>
  <div class="foot"><span>${t.foot1}</span><span>${t.foot2}</span></div>
</div>`;

const html = foto => `<!doctype html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@500;600;700&family=Source+Serif+4:ital,wght@0,400;0,600;0,700;1,400&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">
<style>
  @page{ size:210mm 297mm; margin:0; }
  *{box-sizing:border-box;margin:0;padding:0;}
  body{ font-family:'Source Serif 4',Georgia,serif; color:#241a2e; -webkit-print-color-adjust:exact; print-color-adjust:exact; }
  .sheet{ position:relative; width:210mm; height:297mm; overflow:hidden; background:#f7f0e1; page-break-after:always; padding:10mm 12mm 0; }
  .sheet:last-child{ page-break-after:auto; }
  .band{ display:flex; align-items:baseline; justify-content:space-between; border-bottom:.5mm solid #b8874a; padding-bottom:2mm; }
  .band h1{ font-family:'Cinzel',serif; font-weight:700; font-size:9mm; letter-spacing:.06em; color:#3a2347; }
  .band span{ font-family:'JetBrains Mono',monospace; font-weight:700; font-size:2.9mm; letter-spacing:.08em; color:#8a6a35; text-transform:uppercase; }
  .hero{ position:relative; margin-top:4mm; height:98mm; border-radius:2.5mm; overflow:hidden; border:.4mm solid #b8874a; background:#0b1030; }
  .hero img{ width:100%; height:100%; object-fit:cover; object-position:50% 38%; filter:brightness(1.04) contrast(1.06) saturate(1.1); }
  .shade{ position:absolute; left:0; right:0; bottom:0; height:46%; background:linear-gradient(0deg,rgba(7,9,22,.92),rgba(7,9,22,0)); }
  .herotxt{ position:absolute; left:6mm; right:6mm; bottom:4mm; text-align:center; }
  .tag{ font-family:'Cinzel',serif; font-weight:700; font-size:5.8mm; line-height:1.15; color:#fbf4e3; text-shadow:0 .4mm 1.6mm rgba(0,0,0,.8); }
  .sub{ margin-top:1.6mm; font-family:'Source Serif 4',serif; font-style:italic; font-size:4mm; color:#e7c988; }
  .blurb{ margin-top:3.5mm; font-size:3.6mm; line-height:1.33; color:#3a2d44; }
  .cols{ margin-top:3.5mm; display:grid; grid-template-columns:1fr 1.18fr; gap:5mm; }
  .col{ display:flex; flex-direction:column; gap:3mm; }
  .blk{ background:#fffaf0; border:.3mm solid #cdb98f; border-radius:2mm; padding:3mm 3.6mm 3.2mm; }
  .blk h2{ font-family:'Cinzel',serif; font-weight:700; font-size:4.1mm; letter-spacing:.06em; text-transform:uppercase; color:#8a5a1f; margin-bottom:1.6mm; }
  .blk p{ font-size:3.3mm; line-height:1.3; margin-top:1.4mm; }
  .blk p:first-of-type{ margin-top:0; }
  .blk b{ color:#3a2347; }
  .steps{ margin-top:3mm; }
  .sg{ display:grid; grid-template-columns:repeat(4,1fr); gap:4mm; }
  .sg p{ margin-top:0 !important; font-size:3.2mm !important; }
  .big p{ font-size:3.5mm; line-height:1.34; margin-top:2.6mm; }
  .blk ul{ list-style:none; }
  .blk li{ font-size:3.3mm; line-height:1.3; margin-top:1.2mm; padding-left:3.4mm; position:relative; }
  .blk li:first-child{ margin-top:0; }
  .blk li:before{ content:'◆'; position:absolute; left:0; top:.2mm; font-size:2.2mm; color:#b8874a; }
  .facts{ width:100%; border-collapse:collapse; }
  .facts td{ font-size:3.25mm; line-height:1.28; padding:1.1mm 0; border-bottom:.2mm solid #d8c9a6; vertical-align:top; }
  .facts tr:last-child td{ border-bottom:none; }
  .facts td.k{ font-family:'JetBrains Mono',monospace; font-weight:700; font-size:2.6mm; letter-spacing:.03em; text-transform:uppercase; color:#8a6a35; width:25mm; padding-top:1.5mm; }
  .foot{ position:absolute; left:12mm; right:12mm; bottom:6mm; display:flex; justify-content:space-between; font-family:'JetBrains Mono',monospace; font-size:2.6mm; color:#8a7a5c; }
</style></head><body>${page('it', TXT.it, foto)}${page('en', TXT.en, foto)}</body></html>`;

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM, args: ['--allow-file-access-from-files'] });
  const tmp = path.join(__dirname, '_scheda.html');
  fs.writeFileSync(tmp, html(pathToFileURL(FOTO).href));
  const p = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await p.goto(pathToFileURL(tmp).href);
  await p.waitForTimeout(1500);
  for (const id of ['it', 'en']) await (await p.$('#' + id)).screenshot({ path: path.join(OUT_DIR, 'scheda_' + id + '.png') });
  await p.pdf({ path: PDF, printBackground: true, preferCSSPageSize: true });
  await browser.close();
  fs.unlinkSync(tmp);
  console.log('Fatto: ' + PDF);
})();

// Vérifie les paquets et les règles, puis fait jouer des parties complètes à des robots.
import assert from 'node:assert';
import { CARTES, BETES, CONTREES } from '../public/cartes.js';
import * as G from '../public/jeu.js';
for (let n = 3; n <= 7; n++) for (const e of [1, 2, 3]) assert.equal(G.paquet(e, n).length, 7 * n, `époque ${e}, ${n} joueurs`);
for (const c of CARTES) if (c.de) assert(CARTES.some(d => d.n === c.de && d.e === c.e - 1), c.n + ' vient de ' + c.de);
const id = n => CARTES.find(c => c.n === n).id, neuve = () => { const g = G.nouvellePartie(); for (let i = 0; i < 3; i++) G.nouveauJoueur(g, { nom: 'J' + i, jeton: String(i).repeat(20), mai: [0, 3, 1][i] }); assert(G.agir(g, 0, { t: 'lancer' }), 'contrée obligatoire'); G.agir(g, 0, { t: 'contree', v: 'plaine' }); assert.equal(G.agir(g, 0, { t: 'lancer' }), null); g.joueurs.sort((a, b) => a.nom < b.nom ? -1 : 1); return g; };
{ const g = neuve(), p = g.joueurs[0]; // J0 tortue (bois), J1 mammouth (roche, à droite), J2 escargot (toile, à gauche)
  assert.deepEqual(G.paiements(g, 0, 'b'), [{ p: 0, g: 0, d: 0 }]); assert.deepEqual(G.paiements(g, 0, 'r'), [{ p: 0, g: 0, d: 2 }]); assert.deepEqual(G.paiements(g, 0, 'rt'), []); p.pieces = 4; assert.deepEqual(G.paiements(g, 0, 'rt'), [{ p: 0, g: 2, d: 2 }]); assert.deepEqual(G.paiements(g, 0, 'f'), []);
  p.bat.push(id('Relais du soir')); assert.deepEqual(G.paiements(g, 0, 'r'), [{ p: 0, g: 0, d: 1 }]); p.bat.push(id('Lisière')); assert.deepEqual(G.paiements(g, 0, 'bs'), [{ p: 0, g: 0, d: 0 }]); assert.deepEqual(G.paiements(g, 0, 'bss'), []); p.bat.push(id('Bazar')); assert.deepEqual(G.paiements(g, 0, 'p'), [{ p: 0, g: 0, d: 0 }]);
  p.bat = [id('Autel aux vents')]; assert(G.options(g, 0, id('Carrousel')).chaine); assert.equal(G.options(g, 0, id('Autel aux vents')).batir.length, 0);
  p.bat = ['Herbier', 'Lunette', 'Moulin', 'Serre'].map(id); assert.equal(G.savoir(g, 0), 13); g.contree = 'foret'; assert.equal(G.savoir(g, 0), 16);
  const v = JSON.stringify(G.vue(g, 1)); assert(!v.includes('"jeton"')); assert.equal(G.vue(g, 1).joueurs[0].main, 7); }
{ const g = neuve(), avant = g.joueurs.map(p => [...p.main]); g.joueurs.forEach((p, k) => assert.equal(G.agir(g, k, { t: 'choisir', i: 0, m: 'vendre' }), null)); G.etapeAuto(g); assert.deepEqual(g.joueurs.map(p => p.pieces), [6, 6, 6]); assert.deepEqual(g.joueurs[0].main, avant[2].slice(1)); assert.equal(g.defausse.length, 3); assert.equal(g.tour, 2); }
console.log('Règles vérifiées');
const gagne = BETES.map(() => [0, 0]), cat = {}; for (const contree of Object.keys(CONTREES)) for (const n of [3, 4, 5, 7]) {
  const N = 120; let tot = 0, prem = 0, max = 0; for (let e = 0; e < N; e++) {
    const g = G.nouvellePartie(); g.contree = contree; for (let i = 0; i < n; i++) G.nouveauJoueur(g, { bot: true }); assert.equal(G.agir(g, 0, { t: 'lancer' }), null); let pas = 0;
    while (g.phase === 'jeu') { assert(++pas < 400); const t = performance.now(); G.etapeAuto(g); max = Math.max(max, performance.now() - t); assert(g.joueurs.every(p => p.pieces >= 0)); }
    assert.equal(g.joueurs.reduce((s, p) => s + p.bat.length + p.etages, 0) + g.defausse.length, 21 * n); const c = g.classement; prem += c[0].total; tot += c.reduce((s, x) => s + x.total, 0) / n; c.forEach((x, r) => { const b = gagne[g.joueurs[x.k].mai]; b[1] += 1 / n; if (!r) { b[0]++; for (const q in G.CATEGORIES) cat[q] = (cat[q] || 0) + x[q]; } });
  } console.log(`${contree}, ${n} joueurs : ${Math.round(prem / N)} points pour le vainqueur, ${Math.round(tot / N)} en moyenne, calcul le plus long ${Math.round(max)} ms`);
}
console.log('Victoires par bête (1 = équilibré) :', BETES.map((b, i) => `${b.n.split(' ')[0]} ${(gagne[i][0] / gagne[i][1]).toFixed(2)}`).join(', ')); console.log('Points du vainqueur :', Object.entries(cat).map(([q, v]) => `${q} ${(v / 1920).toFixed(1)}`).join(', '));

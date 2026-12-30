// Le grand écran : la caravane des bêtes, les cartes révélées, les joutes et le classement. Sert à la TV et au mode un seul écran.
import * as G from './jeu.js';
import { CARTES, BETES, CONTREES, FAMILLES, SAISONS } from './cartes.js';
import { esc } from './commun.js';
import { creerPaysage } from './effets.js';
import { son } from './son.js';
import { bete, cite, blason, carte, ico, or, famIco } from './dessin.js';
// Place des bêtes : une rangée en haut, une en bas en sens inverse, pour que les voisins se suivent en cercle.
export function creerCaravane(el) {
  const piste = document.createElement('div'); piste.className = 'piste'; el.append(piste); let cle = '', villes = [];
  return g => {
    const n = g.joueurs.length, c = g.serie + '|' + g.joueurs.map(p => p.mai).join(); if (c !== cle) { cle = c; villes = []; const haut = Math.ceil(n / 2), bas = n - haut; piste.style.setProperty('--n', haut); piste.innerHTML = g.joueurs.map((p, k) => { const h = k < haut, m = h ? haut : bas, i = h ? k : bas - 1 - (k - haut), x = (i + .5) / m * 100; return `<div class="bete ${h ? 'haut' : 'bas'}" data-bete="${k}" style="left:${m < haut ? 50 + (x - 50) * (m / haut) : x}%;--d:${-(k * .37)}s;--c:${BETES[p.mai].c}"><div class="marche">${bete(p.mai)}</div><div class="plaque"></div><div class="revele"></div></div>`; }).join(''); }
    g.joueurs.forEach((p, k) => { const e = piste.children[k], h = p.bat.join() + '|' + p.etages; if (villes[k] !== h) { villes[k] = h; e.querySelector('.cite').innerHTML = cite(p); } e.classList.toggle('pret', g.phase === 'jeu' && g.etape === 'choix' && !!p.choix); e.querySelector('.plaque').innerHTML = `<b>${esc(p.nom)}</b><span>${or(p.pieces)}</span><span>${ico('corne')}${G.cornes(p)}</span>`; });
  };
}
export const tableauScores = g => `<table class="scores"><thead><tr><th></th>${g.classement.map((s, i) => `<th class="${i ? '' : 'premier'}">${blason(g.joueurs[s.k].mai)}<span>${esc(g.joueurs[s.k].nom)}</span></th>`).join('')}</tr></thead><tbody>${Object.entries(G.CATEGORIES).map(([c, n]) => `<tr><th>${n}</th>${g.classement.map(s => `<td>${s[c]}</td>`).join('')}</tr>`).join('')}<tr class="total"><th>Total</th>${g.classement.map(s => `<td>${s.total}</td>`).join('')}</tr></tbody></table>`;
export const familles = p => Object.keys(FAMILLES).map(f => [f, G.famille(p, f)]).filter(x => x[1]).map(([f, n]) => `<span>${famIco(f)}${n}</span>`).join('');
export const listeJoueurs = g => g.joueurs.map((p, k) => `<li class="${g.phase === 'jeu' && g.etape === 'choix' && p.choix ? 'pret' : ''}" style="--c:${BETES[p.mai].c}">${blason(p.mai)}<div><b>${esc(p.nom)}</b><small class="familles">${familles(p) || 'cité vide'}${p.bot || p.on ? '' : ' · absent'}</small></div><strong aria-label="${G.scores(g, k).total} points">${G.scores(g, k).total}</strong></li>`).join('');
export function creerTable({ scene, seigneurs, chronique, bandeau }) {
  const caravane = creerCaravane(scene), paysage = creerPaysage(scene), annonce = document.createElement('div'), fin = document.createElement('div'); annonce.className = 'annonce'; fin.className = 'victoire'; annonce.hidden = fin.hidden = true; scene.append(annonce, fin); let avant = null, vu = 0, mA;
  const annoncer = (h, d = 2100) => { annonce.innerHTML = h; annonce.hidden = true; void annonce.offsetWidth; annonce.hidden = false; clearTimeout(mA); mA = setTimeout(() => annonce.hidden = true, d); };
  function moment(g, e) {
    if (e.t === 'revele') { son('revele'); for (const a of e.l) { const b = scene.querySelector(`[data-bete="${a.k}"] .revele`), p = g.joueurs[a.k]; if (!b) continue; b.innerHTML = a.m === 'vendre' ? `<div class="mot">${ico('piece')} Vente</div>` : a.m === 'etage' ? `<div class="mot">${ico('etage')} Nouvel étage</div>` : carte(a.c); b.classList.remove('visible'); void b.offsetWidth; b.classList.add('visible'); if (a.m !== 'vendre') paysage.dans(500, () => paysage.construire(a.k, a.m === 'etage' ? BETES[p.mai].c : FAMILLES[CARTES[a.c].f].c)); for (const v of a.x || []) if (v >= 0) paysage.dans(250, () => { son('pieces'); paysage.payer(a.k, v, 2); }); } if (e.l.some(a => a.m !== 'vendre')) paysage.dans(500, () => son(e.l.some(a => a.m === 'etage') ? 'etage' : 'bati')); return 2300; }
    if (e.t === 'conflit') { son('joute'); annoncer(`${ico('corne')}<b>Les joutes !</b><span>Victoire : ${e.v}</span>`, 1500); e.l.forEach(([k, j, s], i) => paysage.dans(700 + i * 130, () => paysage.joute(k, j, s, e.v))); return 2600; }
    if (e.t === 'saison') { son('saison'); annoncer(`<b>${SAISONS[e.s - 1]}</b><span>Les cartes passent à ${e.s === 2 ? 'droite' : 'gauche'}</span>`); return 1200; } return 0;
  }
  return g => {
    caravane(g); paysage.regarder(g); seigneurs.innerHTML = listeJoueurs(g); chronique.innerHTML = g.journal.slice(-9).reverse().map(j => `<li>${esc(j.t)}</li>`).join('');
    const reste = G.doitAgir(g).length; bandeau.innerHTML = g.phase === 'fin' ? `<b>${esc(g.joueurs[g.classement[0].k].nom)} mène la caravane !</b>` : `<span>${SAISONS[g.saison - 1]} · tour ${g.tour} sur ${G.REGLAGES.tours}</span><b>${g.etape === 'fouille' ? esc(g.joueurs[g.fouille[0]].nom) + ' fouille les cartes vendues' : reste ? 'Choisissez votre carte' : 'Révélation…'}</b><span>${CONTREES[g.contree].n}</span>`;
    if (!avant || avant.serie !== g.serie) { vu = Math.max(0, ...g.evts.filter(e => e.t !== 'saison' || avant === null).map(e => e.id)); if (avant) vu = g.evts[0]?.id - 1 || 0; }
    let t = 0; for (const e of g.evts.filter(e => e.id > vu)) { vu = e.id; if (t) { const q = e; setTimeout(() => moment(g, q), t); t += { conflit: 2600, saison: 1200, revele: 2300 }[e.t] ?? 0; } else t += moment(g, e); }
    if (g.phase === 'fin') { if (fin.hidden) setTimeout(() => { if (avant?.phase !== 'fin') return; fin.hidden = false; son('victoire'); paysage.feter(); }, Math.max(400, t)); const s = g.classement[0], p = g.joueurs[s.k]; fin.innerHTML = `<div class="rayons"></div><h2>${esc(p.nom)}</h2><p>${BETES[p.mai].n} · ${s.total} points</p>${tableauScores(g)}`; } else fin.hidden = true; avant = g;
  };
}

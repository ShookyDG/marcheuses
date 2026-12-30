// Les règles des Cités Marcheuses. Ce fichier tourne sur le serveur ET dans le navigateur (mode un seul écran).
import { CARTES, BETES, CONTREES, FAMILLES, SAISONS, BRUTES, FINES } from './cartes.js';
export const VERSION = 1;
export const REGLAGES = { joueursMax: 7, joueursMin: 3, piecesDepart: 3, vente: 3, achat: 2, tours: 6, victoires: [1, 3, 5], defaite: -1 };
const melanger = t => { const a = [...t]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const voisins = (g, k) => { const n = g.joueurs.length; return [(k + n - 1) % n, (k + 1) % n]; };
const etagesFaits = p => BETES[p.mai].etages.slice(0, p.etages).map(e => e[1]);
const effets = p => [...p.bat.map(i => CARTES[i].x), ...etagesFaits(p)];
export const famille = (p, f) => f === 'etage' ? p.etages : p.bat.filter(i => CARTES[i].f === f).length;
export const cornes = p => effets(p).reduce((s, x) => s + (x.cornes || 0), 0);
export const vente = g => REGLAGES.vente + (g.contree === 'sel' ? 1 : 0);

// ---------- Ressources et commerce ----------
export const production = p => [BETES[p.mai].r, ...p.bat.flatMap(i => CARTES[i].x.prod || [])]; // ce que les voisins peuvent acheter
const reserve = p => effets(p).flatMap(x => x.libre ? [x.libre] : []); // réservé à la cité
const prix = (p, cote, r) => { const t = BRUTES.includes(r) ? 'brutes' : 'fines'; return effets(p).some(x => x.rabais && x.rabais[0].includes(cote) && x.rabais[1] === t) ? 1 : REGLAGES.achat; };
function couvre(src, besoin) { if (!besoin.length) return true; if (besoin.length > src.length) return false; const [r, ...reste] = besoin; const vus = new Set(); return src.some((s, i) => s.includes(r) && !vus.has(s) && vus.add(s) && couvre(src.filter((_, j) => j !== i), reste)); }
// Façons de payer un coût : liste de { p: pièces à la banque, g: à gauche, d: à droite }, de la moins chère à la plus chère.
export function paiements(g, k, cout) {
  const p = g.joueurs[k], or = +(cout.match(/\d+/)?.[0] || 0); let besoin = cout.replace(/\d/g, '').split(''); if (!besoin.length) return p.pieces >= or ? [{ p: or, g: 0, d: 0 }] : [];
  const mien = production(p), souples = [...mien.filter(s => s.length > 1), ...reserve(p)]; for (const s of mien.filter(s => s.length === 1)) { const i = besoin.indexOf(s); if (i >= 0) besoin.splice(i, 1); }
  let restes = new Set([besoin.sort().join('')]); for (const s of souples) { const n = new Set(restes); for (const r of restes) for (const x of s) if (r.includes(x)) n.add(r.replace(x, '')); restes = n; } if (restes.has('')) return p.pieces >= or ? [{ p: or, g: 0, d: 0 }] : [];
  const [a, b] = voisins(g, k), G = production(g.joueurs[a]), D = production(g.joueurs[b]), vus = new Map(), min = Math.min(...[...restes].map(r => r.length));
  for (const r of restes) { if (r.length > min + 1) continue; const l = r.split(''), essais = new Set(); for (let m = 0; m < 1 << l.length; m++) { const x = l.filter((_, i) => m >> i & 1), y = l.filter((_, i) => !(m >> i & 1)), c = x.join('') + '|' + y.join(''); if (essais.has(c)) continue; essais.add(c); const cg = x.reduce((s, q) => s + prix(p, 'g', q), 0), cd = y.reduce((s, q) => s + prix(p, 'd', q), 0); if (cg + cd + or > p.pieces || vus.has(cg + '_' + cd) || !couvre(G, x) || !couvre(D, y)) continue; vus.set(cg + '_' + cd, { p: or, g: cg, d: cd }); } }
  const t = [...vus.values()]; return t.filter(o => !t.some(q => q !== o && q.g <= o.g && q.d <= o.d)).sort((x, y) => x.g + x.d - y.g - y.d);
}
export const enchaine = (p, c) => !!c.de && p.bat.some(i => CARTES[i].n === c.de);
export const dejaBati = (p, c) => p.bat.some(i => CARTES[i].n === c.n);
export const gratuitDispo = (g, p) => p.gratuitUtilise !== g.saison && etagesFaits(p).some(x => x.gratuit);
export function options(g, k, id) { // tout ce qu'un joueur peut faire d'une carte
  const p = g.joueurs[k], c = CARTES[id], e = BETES[p.mai].etages[p.etages];
  return { deja: dejaBati(p, c), chaine: enchaine(p, c), batir: dejaBati(p, c) ? [] : enchaine(p, c) ? [{ p: 0, g: 0, d: 0 }] : paiements(g, k, c.cout), etage: e ? paiements(g, k, e[0]) : [], fini: !e, gratuit: !dejaBati(p, c) && gratuitDispo(g, p) };
}

// ---------- Création ----------
export const nouvellePartie = () => ({ v: VERSION, phase: 'salon', contree: null, joueurs: [], journal: [], evts: [], n: 0 });
const NOMS_BOT = ['Aspic', 'Bruma', 'Cendre', 'Dorine', 'Elzéar', 'Fanfan', 'Gaspard'];
export function nouveauJoueur(g, { jeton = '', nom, bot = false, mai }) {
  const l = BETES.map((_, i) => i).filter(i => !g.joueurs.some(p => p.mai === i));
  g.joueurs.push({ jeton, bot, on: true, auto: false, mai: l.includes(mai) ? mai : bot ? l[Math.floor(Math.random() * l.length)] : l[0], nom: nom || NOMS_BOT.find(n => !g.joueurs.some(q => q.nom === n)), pieces: 0, bat: [], etages: 0, main: [], choix: null, jetons: [], defaites: 0, gratuitUtilise: 0 }); return g.joueurs.length - 1;
}
const dire = (g, t, k = -1) => { g.journal.push({ id: ++g.n, t, k }); if (g.journal.length > 30) g.journal.shift(); }, evt = (g, t, o = {}) => { g.evts.push({ id: ++g.n, t, ...o }); if (g.evts.length > 12) g.evts.shift(); };
export function paquet(e, n) { const l = CARTES.filter(c => c.e === e && c.q !== 'L').flatMap(c => c.q.filter(m => m <= n).map(() => c.id)); if (e === 3) l.push(...melanger(CARTES.filter(c => c.q === 'L').map(c => c.id)).slice(0, n + 2)); return melanger(l); }
export function lancer(g) {
  const n = g.joueurs.length; if (n < REGLAGES.joueursMin) return `Il faut au moins ${REGLAGES.joueursMin} cités : ajoute un adversaire`; if (!Object.hasOwn(CONTREES, g.contree ?? '')) return 'Choisis d\'abord une contrée';
  g.joueurs = melanger(g.joueurs); Object.assign(g, { phase: 'jeu', saison: 0, tour: 0, etape: 'choix', defausse: [], fouille: [], evts: [], journal: [], classement: null, serie: ++g.n }); g.joueurs.forEach(p => Object.assign(p, { pieces: REGLAGES.piecesDepart, bat: [], etages: 0, main: [], choix: null, jetons: [], defaites: 0, gratuitUtilise: 0, auto: false })); saisonSuivante(g); return null;
}
function saisonSuivante(g) { g.saison++; g.tour = 1; const l = paquet(g.saison, g.joueurs.length); g.joueurs.forEach((p, i) => { p.main = l.slice(i * 7, i * 7 + 7); p.choix = null; }); dire(g, `${SAISONS[g.saison - 1]} commence : les mains passent à ${g.saison === 2 ? 'droite' : 'gauche'}`); evt(g, 'saison', { s: g.saison }); }

// ---------- Déroulement ----------
const compter = (g, k, f, qui) => [...(qui !== 'voisins' ? [k] : []), ...(qui !== 'moi' ? voisins(g, k) : [])].reduce((s, j) => s + famille(g.joueurs[j], f), 0);
function resoudre(g) {
  const n = g.joueurs.length, actes = g.joueurs.map((p, k) => ({ k, ...p.choix, c: p.main[p.choix.i] })), avant = g.joueurs.map(p => p.pieces), posees = [];
  for (const a of actes) { const p = g.joueurs[a.k]; p.main.splice(a.i, 1); p.choix = null; if (a.m === 'vendre') { g.defausse.push(a.c); continue; } const [x, y] = voisins(g, a.k); a.x = x; a.y = y; p.pieces -= a.pay.p + a.pay.g + a.pay.d; if (a.m === 'gratuit') p.gratuitUtilise = g.saison; if (a.m === 'etage') { posees.push([a.k, BETES[p.mai].etages[p.etages][1]]); p.etages++; } else { p.bat.push(a.c); posees.push([a.k, CARTES[a.c].x]); } }
  for (const a of actes) if (a.m === 'vendre') g.joueurs[a.k].pieces += vente(g); else { g.joueurs[a.x].pieces += a.pay.g; g.joueurs[a.y].pieces += a.pay.d; }
  for (const [k, x] of posees) { if (x.pieces) g.joueurs[k].pieces += x.pieces; if (x.par) g.joueurs[k].pieces += compter(g, k, x.par[0], x.par[1]) * x.par[2]; if (x.fouille) g.fouille.push(k); }
  for (const a of actes) dire(g, `${g.joueurs[a.k].nom} ${a.m === 'vendre' ? 'vend une carte' : a.m === 'etage' ? 'élève un étage' : 'bâtit ' + CARTES[a.c].n}`, a.k);
  evt(g, 'revele', { l: actes.map(a => ({ k: a.k, m: a.m, c: a.m === 'vendre' || a.m === 'etage' ? -1 : a.c, d: g.joueurs[a.k].pieces - avant[a.k], x: a.pay && (a.pay.g || a.pay.d) ? [a.pay.g ? a.x : -1, a.pay.d ? a.y : -1] : null })) });
  if (g.tour === REGLAGES.tours) for (const p of g.joueurs) g.defausse.push(...p.main.splice(0)); suite(g, n);
}
export const fouillables = (g, k) => [...new Map(g.defausse.filter(i => !dejaBati(g.joueurs[k], CARTES[i])).map(i => [CARTES[i].n, i])).values()];
function suite(g, n = g.joueurs.length) {
  while (g.fouille.length) { if (fouillables(g, g.fouille[0]).length) { g.etape = 'fouille'; return; } g.fouille.shift(); }
  g.etape = 'choix'; if (g.tour < REGLAGES.tours) { g.tour++; const m = g.joueurs.map(p => p.main), s = g.saison === 2 ? 1 : n - 1; g.joueurs.forEach((p, i) => p.main = m[(i + s) % n]); return; }
  conflits(g); if (g.saison < 3) saisonSuivante(g); else finir(g);
}
function conflits(g) {
  const v = REGLAGES.victoires[g.saison - 1], F = g.joueurs.map(cornes), l = []; g.joueurs.forEach((p, k) => { for (const j of voisins(g, k)) if (F[k] > F[j]) { p.jetons.push(v); if (g.contree === 'canyon') p.pieces += 2; l.push([k, j, 1]); } else if (F[k] < F[j]) { p.jetons.push(REGLAGES.defaite); p.defaites++; l.push([k, j, -1]); } });
  evt(g, 'conflit', { l, v, F }); g.joueurs.forEach((p, k) => { const s = l.filter(x => x[0] === k).reduce((t, x) => t + (x[2] > 0 ? v : -1), 0); if (s) dire(g, `${p.nom} : ${s > 0 ? '+' : ''}${s} aux joutes`, k); });
}
export function savoir(g, k) { const E = effets(g.joueurs[k]), n = ['E', 'P', 'R'].map(s => E.filter(x => x.sci === s).length), j = E.filter(x => x.joker).length, serie = g.contree === 'foret' ? 10 : 7, val = t => t.reduce((s, v) => s + v * v, 0) + serie * Math.min(...t), f = (t, r) => r ? Math.max(...[0, 1, 2].map(i => f(t.map((v, q) => v + (q === i ? 1 : 0)), r - 1))) : val(t); return f(n, j); }
const LEG = { semeur: (g, k) => compter(g, k, 'recolte', 'moi') + compter(g, k, 'atelier', 'moi'), miroirs: (g, k) => Object.keys(FAMILLES).filter(f => famille(g.joueurs[k], f)).length, banquier: (g, k) => Math.min(7, Math.floor(g.joueurs[k].pieces / 2)), cimes: (g, k) => 2 * g.joueurs[k].etages, rival: (g, k) => compter(g, k, 'corne', 'voisins'), convives: (g, k) => compter(g, k, 'fete', 'voisins'), pacifique: (g, k) => 2 * g.joueurs[k].defaites, colporteur: (g, k) => compter(g, k, 'commerce', 'tous'), triomphe: (g, k) => g.joueurs[k].jetons.filter(v => v > 0).length, disciple: (g, k) => compter(g, k, 'savoir', 'voisins') };
export function scores(g, k) {
  const p = g.joueurs[k], s = { joutes: p.jetons.reduce((a, b) => a + b, 0), pieces: Math.floor(p.pieces / 3), etages: etagesFaits(p).reduce((a, x) => a + (x.pts || 0), 0), fete: 0, commerce: 0, legende: 0, savoir: savoir(g, k) };
  for (const i of p.bat) { const { x, f } = CARTES[i]; if (f === 'fete') s.fete += x.pts; if (x.par) s.commerce += compter(g, k, x.par[0], x.par[1]) * x.par[3]; if (x.leg) s.legende += LEG[x.leg](g, k); } s.total = Object.values(s).reduce((a, b) => a + b, 0); return s;
}
export const CATEGORIES = { joutes: 'Joutes', pieces: 'Pièces', etages: 'Étages', fete: 'Fêtes', commerce: 'Commerce', legende: 'Légendes', savoir: 'Savoir' };
function finir(g) { const S = g.joueurs.map((p, k) => ({ k, ...scores(g, k) })); g.classement = S.sort((a, b) => b.total - a.total || g.joueurs[b.k].pieces - g.joueurs[a.k].pieces); g.phase = 'fin'; dire(g, `${g.joueurs[S[0].k].nom} gagne avec ${S[0].total} points`, S[0].k); evt(g, 'fin', { k: S[0].k }); }
export const automatique = p => p.bot || p.auto;
export const doitAgir = g => g.phase !== 'jeu' ? [] : g.etape === 'fouille' ? [g.fouille[0]] : g.joueurs.flatMap((p, k) => p.choix ? [] : [k]);

export function agir(g, k, m) {
  const p = g.joueurs[k];
  if (g.phase === 'salon') {
    if (m.t === 'bot') { if (g.joueurs.length >= REGLAGES.joueursMax) return 'La caravane est complète'; nouveauJoueur(g, { bot: true }); return null; }
    if (m.t === 'retirer') { if (!g.joueurs[m.j]?.bot) return 'Impossible'; g.joueurs.splice(m.j, 1); return null; }
    if (m.t === 'contree') { if (!Object.hasOwn(CONTREES, m.v)) return 'Contrée inconnue'; g.contree = String(m.v); return null; }
    return m.t === 'lancer' ? lancer(g) : 'La partie n\'a pas commencé';
  }
  if (g.phase === 'fin') { if (m.t !== 'rejouer') return 'La partie est finie'; g.phase = 'salon'; return null; }
  if (g.etape === 'fouille') { if (m.t !== 'fouiller' || g.fouille[0] !== k) return 'Patiente un instant'; if (!fouillables(g, k).includes(m.c)) return 'Carte impossible'; g.defausse.splice(g.defausse.indexOf(m.c), 1); p.bat.push(m.c); const x = CARTES[m.c].x; if (x.pieces) p.pieces += x.pieces; if (x.par) p.pieces += compter(g, k, x.par[0], x.par[1]) * x.par[2]; dire(g, `${p.nom} récupère ${CARTES[m.c].n}`, k); evt(g, 'revele', { l: [{ k, m: 'batir', c: m.c, d: 0, x: null }] }); g.fouille.shift(); suite(g); return null; }
  if (m.t === 'annuler') { if (!p.choix) return 'Rien à annuler'; p.choix = null; return null; }
  if (m.t !== 'choisir') return 'Action inconnue'; if (!Number.isInteger(m.i) || m.i < 0 || m.i >= p.main.length) return 'Choisis une carte'; const o = options(g, k, p.main[m.i]);
  if (m.m === 'vendre') { p.choix = { i: m.i, m: 'vendre' }; return null; } if (m.m === 'gratuit') { if (!o.gratuit) return 'Impossible'; p.choix = { i: m.i, m: 'gratuit', pay: { p: 0, g: 0, d: 0 } }; return null; }
  if (m.m !== 'batir' && m.m !== 'etage') return 'Action inconnue'; const pay = o[m.m][m.o ?? 0]; if (!pay) return m.m === 'batir' && o.deja ? 'Tu as déjà ce bâtiment' : 'Il te manque des ressources'; p.choix = { i: m.i, m: m.m, pay }; return null;
}

// ---------- Cités gérées par l'ordinateur ----------
function valeur(g, k, x, f) {
  const p = g.joueurs[k], s = g.saison, essai = q => ({ ...g, joueurs: g.joueurs.map((j, i) => i === k ? q : j) }); let v = (x.pts || 0) + (x.pieces || 0) / 3;
  if (x.prod) { const mien = production(p).join(''); v += x.prod.reduce((t, r) => t + (mien.includes(r[0]) && (r.length < 2 || mien.includes(r[1])) ? .55 : 1), 0) * [4.2, 2.9, 0][s - 1] / (x.prod.length > 1 ? 1.25 : 1); } if (x.libre) v += [4, 3, .5][s - 1]; if (x.rabais) v += [2.4, 1.2, .3][s - 1]; if (x.gratuit) v += (4 - s) * 2; if (x.fouille) v += 4;
  if (x.cornes) { const c = cornes(p); for (const j of voisins(g, k)) { const d = c - cornes(g.joueurs[j]), e = d + x.cornes, w = REGLAGES.victoires[s - 1]; v += d <= 0 && e > 0 ? w * .9 + 1 : d < 0 && e >= 0 ? 1 : e > 3 ? .1 : .7; } }
  if (x.sci || x.joker) { const a = savoir(g, k), b = savoir(essai({ ...p, bat: [...p.bat, CARTES.find(c => x.joker ? c.x.joker : c.x.sci === x.sci).id] }), k); v += (b - a) * (s === 1 ? 1.1 : 1) + [2.6, 1.8, 0][s - 1]; }
  if (x.par) v += compter(g, k, x.par[0], x.par[1]) * (x.par[2] / 3 + x.par[3]) + (f === x.par[0] ? 1 : 0); if (x.leg) v += LEG[x.leg](g, k); return v;
}
export function jouerBot(g, k) {
  if (g.etape === 'fouille') return agir(g, k, { t: 'fouiller', c: fouillables(g, k).map(i => [valeur(g, k, CARTES[i].x, CARTES[i].f), i]).sort((a, b) => b[0] - a[0])[0][1] });
  const p = g.joueurs[k]; let m = null; const prendre = (v, o) => { v += Math.random() * .7; if (!m || v > m.v) m = { v, o }; }, cher = q => (q.p + q.g + q.d) / 3 + (p.pieces - q.p - q.g - q.d < 2 && g.saison < 3 ? .5 : 0), suivant = BETES[p.mai].etages[p.etages], pires = p.main.map(i => valeur(g, k, CARTES[i].x, CARTES[i].f));
  p.main.forEach((id, i) => { const c = CARTES[id], o = options(g, k, id), v = pires[i]; if (o.batir[0]) prendre(v - cher(o.batir[0]) + (CARTES.some(q => q.de === c.n) && g.saison < 3 ? .5 : 0), { m: 'batir', i }); else if (o.gratuit) prendre(v - .5, { m: 'gratuit', i }); if (o.etage[0]) prendre(valeur(g, k, suivant[1]) + .8 - cher(o.etage[0]) + Math.min(1.5, v * .15), { m: 'etage', i }); prendre(vente(g) / 3 + (p.pieces < 2 && g.saison < 3 ? .9 : 0) + Math.min(.8, v * .08), { m: 'vendre', i }); });
  return agir(g, k, { t: 'choisir', ...m.o });
}
const remplace = (g, p) => automatique(p) || (!p.on && !g.local);
// Délai avant la prochaine étape automatique, ou null s'il faut attendre un joueur.
export function delai(g) { if (g.phase !== 'jeu') return null; const l = doitAgir(g); if (!l.length) return 700; if (g.etape === 'fouille') return remplace(g, g.joueurs[l[0]]) ? 2200 : null; if (l.some(k => remplace(g, g.joueurs[k]))) return g.evts.at(-1)?.t === 'saison' ? 1500 : 500; return null; }
export function etapeAuto(g) { if (g.phase !== 'jeu') return; const l = doitAgir(g); if (!l.length) return resoudre(g); for (const k of l) if (remplace(g, g.joueurs[k])) jouerBot(g, k); }

// Ce qu'un joueur a le droit de voir (k = -1 pour le grand écran).
export function vue(g, k) { const f = g.etape === 'fouille' && g.fouille?.[0] === k; return { ...g, moi: k, defausse: f ? g.defausse : (g.defausse?.length ?? 0), joueurs: g.joueurs.map((p, i) => { const { jeton, ...q } = p; return i === k ? q : { ...q, main: q.main.length, choix: !!q.choix }; }) }; }

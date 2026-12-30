// Le paysage qui défile, la lumière du jour et les effets : poussière, pièces, joutes, confettis.
import { THEMES, icoURL } from './dessin.js';
import { ENCRES } from './encre.js';
import { son } from './son.js';
const TAU = Math.PI * 2, al = (a, b) => a + Math.random() * (b - a), CALME = matchMedia('(prefers-reduced-motion: reduce)').matches, LT = 1600;
const { nuit: NU, rouge: RO, ocre: OC, papier: PA } = ENCRES;
export function creerPaysage(el) {
  const fond = document.createElement('canvas'), cv = document.createElement('canvas'), xf = fond.getContext('2d'), x = cv.getContext('2d'); fond.className = 'effets derriere'; cv.className = 'effets devant'; el.prepend(fond); el.append(cv);
  let P = [], g = null, theme = '', couches = [], tourne = false, t0 = 0, w = 0, h = 0, r = 1, dist = 0, fete = 0, soleil = .1, qualite = 1, lent = 0, etoiles = []; const piece = new Image(); piece.src = icoURL('piece');
  const plus = (n, f) => { for (let i = 0; i < Math.ceil(n * (qualite ? 1 : .5)); i++) P.push({ age: 0, vie: 1, s: 4, vx: 0, vy: 0, g: 0, ...f(i) }); }, place = k => { const e = el.querySelector(`[data-bete="${k}"]`); if (!e) return [w / 2, h / 2, 100]; const a = e.getBoundingClientRect(), b = el.getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width]; }, dans = (ms, f) => setTimeout(() => { if (cv.isConnected) { f(); reveiller(); } }, ms);
  function couche(H, f) { const c = document.createElement('canvas'); c.width = LT; c.height = H; f(c.getContext('2d')); return c; }
  function preparer() { // deux plans découpés, en aplats, qui défilent ; chacun se raccorde à lui-même
    const T = THEMES[theme], crete = (x, H, base, amp, n, c, t) => { const p = Array.from({ length: n }, () => base - Math.random() * amp), l = LT / n; x.fillStyle = c; x.beginPath(); x.moveTo(0, H); x.lineTo(0, base); p.forEach((q, i) => { x.lineTo((i + .5) * l, q); x.lineTo((i + 1) * l, base); }); x.lineTo(LT, H); x.fill(); x.strokeStyle = t; x.lineWidth = 5; p.forEach((q, i) => { for (let k = 1; k < 5; k++) { const u = k / 5.500; x.beginPath(); x.moveTo((i + .5) * l + l * .5 * u, q + (base - q) * u); x.lineTo((i + .5) * l + l * .5 * u - l * .16 * (1 - u * .5), Math.min(base, q + (base - q) * (u + .34))); x.stroke(); } }); };
    const arbre = (x, X, Y, s, c) => { x.fillStyle = c; x.beginPath(); if (theme === 'foret') for (const k of [0, 1, 2]) { x.moveTo(X, Y - (74 - k * 18) * s); x.lineTo(X + (13 + k * 6) * s, Y - (42 - k * 18) * s); x.lineTo(X - (13 + k * 6) * s, Y - (42 - k * 18) * s); } else if (theme === 'canyon') { x.roundRect(X - 6 * s, Y - 54 * s, 12 * s, 58 * s, 6 * s); x.roundRect(X - 21 * s, Y - 40 * s, 8 * s, 21 * s, 4 * s); x.rect(X - 17 * s, Y - 27 * s, 14 * s, 8 * s); x.roundRect(X + 12 * s, Y - 46 * s, 8 * s, 22 * s, 4 * s); x.rect(X + 3 * s, Y - 32 * s, 13 * s, 8 * s); } else if (theme === 'sel') { x.moveTo(X, Y - 46 * s); x.lineTo(X + 15 * s, Y + 4); x.lineTo(X - 17 * s, Y + 4); } else { x.arc(X, Y - 32 * s, 22 * s, 0, TAU); x.rect(X - 3 * s, Y - 14 * s, 6 * s, 20 * s); } x.fill(); };
    couches = [{ v: 5, y: .33, H: 260, c: couche(260, x => crete(x, 260, 190, 150, 8, T.loin, T.ciel)) }, { v: 13, y: .38, H: 170, c: couche(170, x => { x.fillStyle = T.mi; x.fillRect(0, 86, LT, 90); for (let i = 0; i < 14; i++) arbre(x, 45 + i * 112 + al(-30, 30), 90, al(.7, 1.25), T.mi); }) }];
    etoiles = Array.from({ length: 34 }, () => [Math.random(), Math.random() * .3, al(3, 7), al(0, 6)]);
  }
  function arriere(d, t) {
    const T = THEMES[theme], X = xf, s = Math.max(.55, h / 700); X.fillStyle = T.ciel; X.fillRect(0, 0, w, h);
    const jour = g?.saison ? (g.saison - 1 + (g.tour - 1) / 6) / 3 : .7; soleil += (jour - soleil) * Math.min(1, d * .8); const sx = w * (.12 + .76 * soleil), sy = h * (.27 - .14 * Math.sin(soleil * Math.PI)), D = w + h;
    X.fillStyle = T.rais; X.beginPath(); for (let i = 0; i < 22; i++) { const q = i / 22 * TAU + t * .02; X.moveTo(sx, sy); X.lineTo(sx + Math.cos(q - .07) * D, sy + Math.sin(q - .07) * D); X.lineTo(sx + Math.cos(q + .07) * D, sy + Math.sin(q + .07) * D); } X.fill();
    if (theme === 'foret' || g?.saison === 3) { X.fillStyle = theme === 'foret' ? PA : NU; for (const [a, b, q, f] of etoiles) { const z = q * s * (.7 + .3 * Math.sin(t * 2 + f)), U = a * w, V = b * h; X.beginPath(); X.moveTo(U, V - z); X.lineTo(U + z * .25, V - z * .25); X.lineTo(U + z, V); X.lineTo(U + z * .25, V + z * .25); X.lineTo(U, V + z); X.lineTo(U - z * .25, V + z * .25); X.lineTo(U - z, V); X.lineTo(U - z * .25, V - z * .25); X.fill(); } }
    X.fillStyle = T.soleil; X.beginPath(); X.arc(sx, sy, h * .105, 0, TAU); X.fill(); X.strokeStyle = T.ciel; X.lineWidth = 3 * s; for (let i = 0; i < 4; i++) { const y = sy + h * (.03 + i * .02); X.beginPath(); X.moveTo(sx - h * .11, y); X.lineTo(sx + h * .11, y); X.stroke(); }
    dist += d * 26; for (const c of couches) { const l = LT * s, H = c.H * s, x0 = -((dist * c.v / 13 * s) % l), y = h * c.y - H * (c.v < 9 ? .72 : .5); for (let a = x0; a < w; a += l) X.drawImage(c.c, a, y, l + 1, H); }
    X.fillStyle = T.sol; X.fillRect(0, h * .4, w, h); X.strokeStyle = T.trait; X.lineCap = 'butt'; for (let i = 0; i < 64; i++) { const q = (i * 37 % 64) / 64, y = h * (.415 + q * .58), v = 1 + q * 1.8, L = (30 + i * 53 % 90) * v * s, m = w + L + 60, x0 = ((i * .618 % 1 * m - dist * 2.4 * v * s) % m + m) % m - L; X.lineWidth = (1.4 + q * 2.6) * s; X.beginPath(); X.moveTo(x0, y); X.lineTo(x0 + L, y); X.stroke(); }
  }
  function peindre(p) {
    const q = p.age / p.vie; x.globalAlpha = Math.max(0, Math.min(1, q < .1 ? q * 10 : 1 - Math.max(0, (q - .55) / .45))); x.fillStyle = x.strokeStyle = p.c || '#fff';
    switch (p.k) {
      case 'trait': x.lineWidth = p.s * .6; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .045, p.y - p.vy * .045); x.stroke(); break;
      case 'confetti': x.save(); x.translate(p.x, p.y); x.rotate(p.r + p.age * p.vr); x.scale(1, Math.cos(p.age * 9 + p.r)); x.fillRect(-p.s, -p.s * .6, p.s * 2, p.s * 1.2); x.restore(); break;
      case 'piece': { if (p.age < 0) return; const X = p.x + (p.bx - p.x) * q, Y = p.y + (p.by - p.y) * q - Math.sin(q * Math.PI) * p.h; x.globalAlpha = 1; x.drawImage(piece, X - p.s, Y - p.s, p.s * 2, p.s * 2); break; }
      case 'texte': x.globalAlpha = Math.min(1, (1 - q) * 2.5); x.font = `400 ${p.s}px Titre, serif`; x.textAlign = 'center'; x.lineWidth = p.s * .2; x.lineJoin = 'round'; x.strokeStyle = NU; { const Y = p.y - p.s * 1.4 * (1 - (1 - q) ** 2); x.strokeText(p.t, p.x, Y); x.fillText(p.t, p.x, Y); } break;
      default: { const R = p.s * (1 + q * (p.gr || 0)) * (q > .6 ? (1 - q) / .4 : 1); x.globalAlpha = 1; x.fillStyle = PA; x.strokeStyle = NU; x.lineWidth = Math.max(1.500, p.s * .22); x.beginPath(); x.arc(p.x, p.y, Math.max(0, R), 0, TAU); x.fill(); x.stroke(); }
    }
  }
  const gerbe = (X, Y, n, C, v) => plus(n, () => { const a = al(0, TAU), u = al(v * .3, v); return { k: 'trait', x: X, y: Y, vx: Math.cos(a) * u, vy: Math.sin(a) * u - 60, g: 380, vie: al(.35, .8), s: al(3, 7), c: C[Math.floor(al(0, C.length))] }; }), confettis = (X, Y, n, C, v = 1) => plus(n, () => ({ k: 'confetti', x: X, y: Y, vx: al(-200, 200) * v, vy: al(-330, -90) * v, g: 460, vie: al(1, 1.9), s: al(3, 7), r: al(0, 6), vr: al(-7, 7), c: C[Math.floor(al(0, C.length))] })), texte = (X, Y, t, c, s) => P.push({ k: 'texte', x: X, y: Y, t, c, s, age: 0, vie: 1.9 });
  const api = {
    regarder(v) { g = v; if (v.contree && v.contree !== theme) { theme = v.contree; preparer(); } reveiller(); },
    construire(k, c) { const [X, Y, W] = place(k); plus(9, () => ({ x: X + al(-W * .25, W * .25), y: Y + W * .1 + al(-8, W * .05), vx: al(-90, 90), vy: al(-20, 4), vie: al(.35, .7), s: W * .02, gr: 1.1, a: .6, c: '#fff6e6' })); confettis(X, Y - W * .2, 16, [c, OC, PA, RO], W / 320); },
    payer(a, b, n) { const [X, Y, W] = place(a), [U, V] = place(b); for (let i = 0; i < Math.min(5, n + 1); i++) P.push({ k: 'piece', x: X, y: Y, bx: U, by: V, h: 70 + i * 14, s: Math.max(9, W * .06), age: -i * .1, vie: .9 }); },
    joute(k, j, s, v) { const [X, Y, W] = place(k), [U, V] = place(j); if (s > 0) { gerbe((X + U) / 2, (Y + V) / 2, 26, [RO, OC, PA, NU], 330); } texte(X + (U - X) * .2, Y - W * .1 + (V - Y) * .12, s > 0 ? '+' + v : '−1', s > 0 ? OC : RO, Math.max(20, W * .15)); },
    feter() { fete = 14; reveiller(); }, dans,
  };
  function image(ms) {
    if (document.hidden || !el.isConnected || !theme) { tourne = false; return; } const brut = (ms - t0) / 1000, d = Math.max(0, Math.min(.05, brut)); t0 = ms; if (brut > .034 && brut < .5) { if (++lent > 90) qualite = 0; } else lent = Math.max(0, lent - .5);
    const W = el.clientWidth, H = el.clientHeight, R = Math.min(devicePixelRatio || 1, qualite ? 1.5 : 1); if (!W || !H) { tourne = false; return; } if (W !== w || H !== h || R !== r) { w = W; h = H; r = R; for (const c of [cv, fond]) { c.width = w * r; c.height = h * r; } }
    xf.setTransform(r, 0, 0, r, 0, 0); arriere(CALME ? 0 : d, ms / 1000); x.setTransform(r, 0, 0, r, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, w, h);
    if (!CALME && Math.random() < d * 5 && g?.joueurs) { const [X, Y, B] = place(Math.floor(al(0, g.joueurs.length))); plus(1, () => ({ x: X + al(-B * .35, B * .3), y: Y + B * .36, vx: al(-50, -20), vy: al(-14, -4), vie: al(.6, 1.2), s: B * .018, gr: 2, a: .4, c: '#fff6e6' })); }
    if (fete > 0) { fete -= d; if (Math.random() < d * 1.8) { son('artifice'); const X = al(w * .1, w * .9), Y = al(h * .08, h * .5); dans(330, () => gerbe(X, Y, 50, [RO, OC, PA, NU], 330)); } if (Math.random() < d * 14) plus(1, () => ({ k: 'confetti', x: al(0, w), y: -10, vx: al(-20, 20), vy: al(70, 150), g: 10, vie: al(4, 6), s: al(4, 8), r: al(0, 6), vr: al(-4, 4), c: [RO, OC, PA, NU][Math.floor(al(0, 4))] })); }
    const l = P; P = []; for (const p of l) { p.age += d; if (p.age >= p.vie) continue; if (p.vx !== undefined) { p.vy += p.g * d; p.x += p.vx * d; p.y += p.vy * d; } peindre(p); P.push(p); } if (!CALME || P.length || fete > 0) requestAnimationFrame(image); else tourne = false;
  }
  function reveiller() { if (tourne || document.hidden) return; tourne = true; t0 = performance.now(); requestAnimationFrame(image); }
  document.addEventListener('visibilitychange', reveiller); addEventListener('resize', reveiller); return api;
}

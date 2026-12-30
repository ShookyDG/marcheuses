// Les quatre encres de l'affiche. Tout le jeu est dessiné avec elles : change une valeur ici et tout suit.
export const ENCRES = { nuit: '#1b2340', rouge: '#d8452e', ocre: '#e9b45a', papier: '#f6ead2' };
const rvb = h => { h = h.slice(1); if (h.length < 6) h = [...h].map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
export const melange = (c, p, q = '#fff') => { const a = rvb(c), b = rvb(q); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * p / 100).toString(16).padStart(2, '0')).join(''); };
const fixes = new Set(Object.values(ENCRES)), vues = {};
const encre = h => { if (fixes.has(h)) return h; if (vues[h]) return vues[h]; const [r, v, b] = rvb(h), l = (.3 * r + .6 * v + .1 * b) / 255; return vues[h] = l < .26 ? ENCRES.nuit : l < .5 ? ENCRES.rouge : l < .77 ? ENCRES.ocre : ENCRES.papier; };
// Ramène toutes les couleurs d'un dessin à l'encre la plus proche.
export const encrer = s => s.replace(/#[0-9a-f]{6}\b|#[0-9a-f]{3}\b/gi, h => encre(h.toLowerCase()));
// Contour de papier autour d'une forme, comme une découpe d'imprimeur.
export const cerne = (s, k = 11) => s.replace(/fill="(?!none)[^"]*"/g, `fill="${ENCRES.papier}"`).replace(/stroke="[^"]*" stroke-width="([\d.]+)"/g, (m, w) => `stroke="${ENCRES.papier}" stroke-width="${+w + k}"`);

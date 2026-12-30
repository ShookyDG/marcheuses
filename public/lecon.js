// La leçon de ce jeu : ses étapes, dans l'ordre. Le moteur est dans tuto.js.
import * as G from '/jeu.js';
import { CARTES } from '/cartes.js';
import { $ } from '/commun.js';
import { ico } from '/dessin.js';
import { creerTable } from '/table.js';
import { creerCommande } from '/commande.js';
import { reglagesSon } from '/son.js';
import { creerTuto } from '/tuto.js';
const g = G.nouvellePartie(); g.local = true; g.contree = 'plaine'; G.nouveauJoueur(g, { nom: 'Toi', mai: 0 }); G.nouveauJoueur(g, { bot: true, mai: 3 }); G.nouveauJoueur(g, { bot: true, mai: 1 }); G.lancer(g); g.joueurs.sort((a, b) => [0, 3, 1].indexOf(a.mai) - [0, 3, 1].indexOf(b.mai));
const J = g.joueurs, id = n => CARTES.find(c => c.n === n).id, nom = i => CARTES[J[0].main[i]]?.n;
// Prépare un tour : ta main, ta cité, tes pièces, et des voisins sages.
function tour({ saison = 1, t = 1, main, bat = [], pieces = 3, etages = 0, voisins = ['Autel aux vents', 'Auberge'] }) {
  Object.assign(g, { saison, tour: t, etape: 'choix', fouille: [], phase: 'jeu' }); J.forEach((p, k) => Object.assign(p, { choix: null, pieces: k ? 3 : pieces, etages: k ? 0 : etages, bat: k ? [] : bat.map(id), main: (k ? [...voisins, ...voisins, ...voisins] : main).slice(0, main.length).map(id) }));
}
function agir(m) { const e = G.agir(g, 0, m); if (e) return e; J.forEach((p, k) => { if (k) G.agir(g, k, { t: 'choisir', i: 0, m: 'vendre' }); }); G.etapeAuto(g); }
const veut = (carte, mode, conseil) => m => m.t !== 'choisir' ? false : nom(m.i) !== carte ? `Choisis plutôt « ${carte} ».` : m.m === mode || conseil, eclaire = c => `.main .fiche[data-i="${J[0].main.indexOf(id(c))}"], .choix [data-m].fort`;
const table = creerTable({ scene: $('#scene'), seigneurs: $('#seigneurs'), chronique: $('#chronique'), bandeau: $('#bandeau') }), commande = creerCommande({ panneau: $('#panneau'), envoyer: m => tuto.envoyer(m) });
const etapes = [
  { t: 'Bienvenue dans la caravane', d: 'Tu guides Orme, la tortue. Chaque bête porte une cité qui grandit carte après carte. Après trois époques, la cité qui a le plus de points gagne. Tu vas jouer un tour de chaque sorte.', prep: () => tour({ main: ['Carrière', 'Herbier', 'Palissade', 'Autel aux vents', 'Auberge'] }) },
  { t: 'Bâtir', d: 'À chaque tour, tout le monde choisit une carte <b>en même temps</b>. Touche « Carrière », puis « Bâtir ». Elle ne coûte rien et te donnera de la roche à chaque tour.', montre: () => eclaire('Carrière'), attend: veut('Carrière', 'batir', 'Appuie sur « Bâtir ».'), bravo: 'Regarde ta cité : un bâtiment de plus. Et ta main est passée à ton voisin !', pause: 3400 },
  { t: 'Acheter aux voisins', d: () => `« Herbier » demande de la toile ${ico('t')}. Tu n'en as pas, mais ton voisin de gauche en produit. Bâtis-la : tu lui verses <b>2 pièces</b>, et il ne perd rien. On n'achète qu'à ses deux voisins.`, prep: () => tour({ t: 2, bat: ['Carrière'], main: ['Herbier', 'Tour de guet', 'Pressoir', 'Kiosque'] }), montre: () => eclaire('Herbier'), attend: veut('Herbier', 'batir', 'Appuie sur « Bâtir » : le prix est indiqué.'), pause: 3200 },
  { t: 'Vendre une carte', d: 'Plus une pièce ? Vends n\'importe quelle carte pour en gagner 3. C\'est aussi le moyen d\'enlever une carte utile à ton voisin.', prep: () => tour({ t: 3, bat: ['Carrière', 'Herbier'], pieces: 0, main: ['Lunette', 'Enclos', 'Quai des porteurs'] }), montre: '.main .fiche, .choix [data-m="vendre"]', attend: m => m.t === 'choisir' && (m.m === 'vendre' || 'Pour cette étape, vends la carte.'), pause: 2800 },
  { t: 'Élever un étage', d: () => `Une carte peut aussi servir de pierre à ta bête. Le premier étage d'Orme coûte ${ico('r')}${ico('r')} et vaut 3 points. Choisis la carte la moins utile, puis « Élever un étage ».`, prep: () => tour({ t: 4, bat: ['Carrière', 'Herbier', 'Ravin'], main: ['Dune', 'Moulin', 'Friche'] }), montre: '.main .fiche, .choix [data-m="etage"]', attend: m => m.t === 'choisir' && (m.m === 'etage' || 'Choisis « Élever un étage ».'), pause: 3200 },
  { t: 'Les enchaînements', d: 'Nous voilà à la deuxième époque. « Carrousel » coûte deux ressources, mais tu possèdes déjà l\'« Autel aux vents », qui l\'ouvre : il est <b>gratuit</b>. Bâtis-le. Le bas de chaque carte dit ce qu\'elle ouvre.', prep: () => tour({ saison: 2, t: 1, bat: ['Carrière', 'Autel aux vents', 'Herbier'], etages: 1, main: ['Carrousel', 'Rempart', 'Planétarium', 'Caravane'] }), montre: () => eclaire('Carrousel'), attend: veut('Carrousel', 'batir', 'Appuie sur « Bâtir » : c\'est gratuit.'), pause: 2800 },
  { t: 'Les joutes', d: () => `C'est le dernier tour de la première époque. À la fin de chaque époque, on compare ses cornes ${ico('corne')} à celles de chaque voisin : 1, 3 puis 5 points par victoire, et −1 par défaite. Bâtis « Palissade » pour passer devant.`, prep: () => tour({ saison: 1, t: 6, bat: ['Carrière', 'Autel aux vents', 'Herbier'], etages: 1, main: ['Palissade', 'Auberge'] }), montre: () => eclaire('Palissade'), attend: veut('Palissade', 'batir', 'Appuie sur « Bâtir ».'), bravo: 'Tu bats tes deux voisins !', pause: 6500 },
  { t: 'Le savoir', d: () => `Les symboles ${ico('E')} ${ico('P')} ${ico('R')} rapportent leur nombre multiplié par lui-même : 3 pareils valent 9 points. Chaque série des trois ajoute 7 points. Tu as une plante et un rouage : bâtis « Lunette » pour finir la série.`, prep: () => tour({ saison: 1, t: 5, bat: ['Carrière', 'Herbier', 'Moulin', 'Plongeurs'], etages: 1, main: ['Lunette', 'Dune'] }), montre: () => eclaire('Lunette'), attend: veut('Lunette', 'batir', 'Appuie sur « Bâtir ».'), bravo: '1 + 1 + 1, plus 7 : 10 points d\'un coup.', pause: 3200 },
  { t: 'Tu sais jouer !', d: 'Quelques conseils : prends des ressources à la première époque, regarde ce que tes voisins produisent, et choisis une ou deux directions plutôt que tout à la fois. À la troisième époque, les Légendes récompensent des choses particulières.', prep: () => tour({ saison: 3, t: 1, bat: ['Carrière', 'Herbier', 'Moulin', 'Plongeurs', 'Lunette', 'Autel aux vents', 'Carrousel', 'Palissade'], etages: 2, main: ['Grand opéra', 'Arsenal', 'Le Semeur', 'Phare'] }) },
];
reglagesSon({ musique: true });
const tuto = creerTuto({ coach: $('#coach'), etapes, agir, rendre: () => { table(structuredClone(G.vue(g, -1))); commande.maj(structuredClone(G.vue(g, 0))); } });
window.__tuto = { g, G, tuto };

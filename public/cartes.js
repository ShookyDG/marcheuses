// Toutes les cartes, les bêtes et les contrées. C'est le fichier à modifier pour équilibrer ou inventer.
// Ressources brutes : b bois, r roche, s sel, f fer. Raffinées : h huile, t toile, p perle. Un chiffre dans un coût = des pièces.
export const RES = { b: { n: 'Bois', c: '#a8683a' }, r: { n: 'Roche', c: '#8d93a8' }, s: { n: 'Sel', c: '#f3e9ee' }, f: { n: 'Fer', c: '#4f6f8f' }, h: { n: 'Huile', c: '#e8b02c' }, t: { n: 'Toile', c: '#e0709a' }, p: { n: 'Perle', c: '#7fd6cf' } };
export const BRUTES = 'brsf', FINES = 'htp';
export const FAMILLES = { recolte: { n: 'Récolte', c: '#e9b45a' }, atelier: { n: 'Atelier', c: '#f6ead2' }, fete: { n: 'Fête', c: '#d8452e' }, commerce: { n: 'Commerce', c: '#e9b45a' }, corne: { n: 'Cornes', c: '#1b2340' }, savoir: { n: 'Savoir', c: '#f6ead2' }, legende: { n: 'Légende', c: '#1b2340' } };
export const SAISONS = ['L\'Aube', 'Le Zénith', 'Le Crépuscule'];
export const SCIENCES = { E: 'Étoile', P: 'Plante', R: 'Rouage' };
// c(époque, famille, nom, coût, effet, exemplaires selon le nombre de joueurs, bâtiment qui la rend gratuite)
const L = [], c = (e, f, n, cout, x, q, de) => L.push({ e, f, n, cout, x, q, de });
c(1, 'recolte', 'Bosquet', '', { prod: ['b'] }, [3, 4]); c(1, 'recolte', 'Carrière', '', { prod: ['r'] }, [3, 5]); c(1, 'recolte', 'Saline', '', { prod: ['s'] }, [3, 5]); c(1, 'recolte', 'Filon', '', { prod: ['f'] }, [3, 4]);
c(1, 'recolte', 'Lisière', '1', { prod: ['bs'] }, [3]); c(1, 'recolte', 'Ravin', '1', { prod: ['rf'] }, [3]); c(1, 'recolte', 'Friche', '1', { prod: ['bf'] }, [5]); c(1, 'recolte', 'Falaise', '1', { prod: ['rs'] }, [6]); c(1, 'recolte', 'Dune', '1', { prod: ['sf'] }, [7]);
c(1, 'atelier', 'Pressoir', '', { prod: ['h'] }, [3, 6]); c(1, 'atelier', 'Tisserand', '', { prod: ['t'] }, [3, 6]); c(1, 'atelier', 'Plongeurs', '', { prod: ['p'] }, [3, 6]);
c(1, 'fete', 'Bal des lanternes', 'h', { pts: 3 }, [3, 6]); c(1, 'fete', 'Fontaine chantante', 'r', { pts: 3 }, [3, 5]); c(1, 'fete', 'Autel aux vents', '', { pts: 2 }, [3, 4]); c(1, 'fete', 'Kiosque', '1', { pts: 3 }, [4, 7]);
c(1, 'commerce', 'Relais du matin', '', { rabais: ['g', 'brutes'] }, [3, 7]); c(1, 'commerce', 'Relais du soir', '', { rabais: ['d', 'brutes'] }, [3, 7]); c(1, 'commerce', 'Quai des porteurs', '', { rabais: ['gd', 'fines'] }, [3, 6]); c(1, 'commerce', 'Auberge', '', { pieces: 5 }, [4, 5, 7]);
c(1, 'corne', 'Palissade', 'b', { cornes: 1 }, [3, 6]); c(1, 'corne', 'Tour de guet', 'f', { cornes: 1 }, [3, 5]); c(1, 'corne', 'Enclos', 's', { cornes: 1 }, [3, 4, 7]);
c(1, 'savoir', 'Herbier', 't', { sci: 'P' }, [3, 5]); c(1, 'savoir', 'Lunette', 'p', { sci: 'E' }, [3, 7]); c(1, 'savoir', 'Moulin', 'h', { sci: 'R' }, [3, 4]);

c(2, 'recolte', 'Grande futaie', '1', { prod: ['b', 'b'] }, [3, 4]); c(2, 'recolte', 'Carrière profonde', '1', { prod: ['r', 'r'] }, [3, 4]); c(2, 'recolte', 'Marais salant', '1', { prod: ['s', 's'] }, [3, 4]); c(2, 'recolte', 'Haut fourneau', '1', { prod: ['f', 'f'] }, [3, 4]);
c(2, 'atelier', 'Pressoir', '', { prod: ['h'] }, [3, 5]); c(2, 'atelier', 'Tisserand', '', { prod: ['t'] }, [3, 5]); c(2, 'atelier', 'Plongeurs', '', { prod: ['p'] }, [3, 5]);
c(2, 'fete', 'Théâtre d\'ombres', 'bbt', { pts: 4 }, [3, 5], 'Bal des lanternes'); c(2, 'fete', 'Canal aérien', 'rrs', { pts: 5 }, [3, 7], 'Fontaine chantante'); c(2, 'fete', 'Colonne des anciens', 'ffr', { pts: 4 }, [3, 7]); c(2, 'fete', 'Carrousel', 'bs', { pts: 3 }, [3, 6], 'Autel aux vents');
c(2, 'commerce', 'Caravane', 'bb', { libre: BRUTES }, [3, 5, 6], 'Relais du matin'); c(2, 'commerce', 'Bazar', 'rs', { libre: FINES }, [3, 6, 7], 'Relais du soir'); c(2, 'commerce', 'Péage', '', { par: ['recolte', 'tous', 1, 0] }, [3, 6]); c(2, 'commerce', 'Foire', '', { par: ['atelier', 'tous', 2, 0] }, [4, 7]);
c(2, 'corne', 'Rempart', 'rrb', { cornes: 2 }, [3, 7]); c(2, 'corne', 'Écurie', 'sbf', { cornes: 2 }, [3, 5], 'Enclos'); c(2, 'corne', 'Champ de tir', 'bbh', { cornes: 2 }, [3, 6], 'Tour de guet'); c(2, 'corne', 'Camp d\'entraînement', 'ffs', { cornes: 2 }, [4, 6, 7], 'Palissade');
c(2, 'savoir', 'Serre', 'sst', { sci: 'P' }, [3, 4], 'Herbier'); c(2, 'savoir', 'Planétarium', 'rrp', { sci: 'E' }, [3, 5], 'Lunette'); c(2, 'savoir', 'Automates', 'fbh', { sci: 'R' }, [3, 6], 'Moulin'); c(2, 'savoir', 'Académie', 'brt', { sci: 'E' }, [3, 7], 'Herbier');

c(3, 'fete', 'Palais des brumes', 'brsfhtp', { pts: 8 }, [3, 7]); c(3, 'fete', 'Grand opéra', 'sstph', { pts: 7 }, [3, 6], 'Théâtre d\'ombres'); c(3, 'fete', 'Jardin des géants', 'bbs', { pts: 5 }, [3, 4], 'Carrousel'); c(3, 'fete', 'Hôtel des voyageurs', 'rrfp', { pts: 6 }, [3, 5, 6], 'Colonne des anciens');
c(3, 'commerce', 'Port des sables', 'bfh', { par: ['recolte', 'moi', 1, 1] }, [3, 4], 'Caravane'); c(3, 'commerce', 'Phare', 'rrt', { par: ['commerce', 'moi', 1, 1] }, [3, 6], 'Bazar'); c(3, 'commerce', 'Halle couverte', 'ssp', { par: ['atelier', 'moi', 2, 2] }, [4, 6]); c(3, 'commerce', 'Cirque ambulant', 'ffb', { par: ['etage', 'moi', 3, 1] }, [3, 5, 7]);
c(3, 'corne', 'Citadelle', 'rrrf', { cornes: 3 }, [3, 7], 'Rempart'); c(3, 'corne', 'Arsenal', 'bbft', { cornes: 3 }, [3, 4, 7]); c(3, 'corne', 'Engins de siège', 'ssbh', { cornes: 3 }, [3, 5], 'Champ de tir'); c(3, 'corne', 'Lice royale', 'ffsr', { cornes: 3 }, [4, 5, 6], 'Camp d\'entraînement');
c(3, 'savoir', 'Jardin botanique', 'ssht', { sci: 'P' }, [3, 6], 'Serre'); c(3, 'savoir', 'Université', 'bbtp', { sci: 'E' }, [3, 4], 'Académie'); c(3, 'savoir', 'Horloge géante', 'ffph', { sci: 'R' }, [3, 5], 'Automates'); c(3, 'savoir', 'Cartographes', 'rbt', { sci: 'E' }, [3, 7], 'Planétarium'); c(3, 'savoir', 'Laboratoire', 'rrfh', { sci: 'R' }, [3, 7]); c(3, 'savoir', 'Apothicaire', 'sbp', { sci: 'P' }, [3, 5]);
// Légendes : on en tire quelques-unes au hasard à chaque partie. pts(j) reçoit des compteurs calculés par jeu.js.
c(3, 'legende', 'Le Semeur', 'bbss', { leg: 'semeur', d: '1 point par Récolte et par Atelier de ta cité' }, 'L'); c(3, 'legende', 'Les Miroirs', 'htp', { leg: 'miroirs', d: '1 point par famille de cartes présente dans ta cité' }, 'L'); c(3, 'legende', 'Le Banquier', 'rrh', { leg: 'banquier', d: '1 point par lot de 2 pièces, 7 au plus' }, 'L'); c(3, 'legende', 'Les Cimes', 'rrbf', { leg: 'cimes', d: '2 points par étage de ta bête' }, 'L'); c(3, 'legende', 'Le Rival', 'ffb', { leg: 'rival', d: '1 point par carte Cornes chez tes voisins' }, 'L'); c(3, 'legende', 'Les Convives', 'sst', { leg: 'convives', d: '1 point par carte Fête chez tes voisins' }, 'L');
c(3, 'legende', 'Le Génie', 'bfpt', { joker: 1, d: 'Compte comme le symbole de Savoir de ton choix' }, 'L'); c(3, 'legende', 'Le Pacifique', 'bst', { leg: 'pacifique', d: '2 points par défaite subie' }, 'L'); c(3, 'legende', 'Le Colporteur', 'brh', { leg: 'colporteur', d: '1 point par carte Commerce chez toi et tes voisins' }, 'L'); c(3, 'legende', 'Le Triomphe', 'ffrp', { leg: 'triomphe', d: '1 point par victoire remportée' }, 'L'); c(3, 'legende', 'Le Disciple', 'rrp', { leg: 'disciple', d: '1 point par carte Savoir chez tes voisins' }, 'L');
export const CARTES = L.map((x, id) => ({ id, ...x }));

export const BETES = [
  { n: 'Orme la tortue', c: '#e9b45a', r: 'b', etages: [['rr', { pts: 3 }], ['sss', { pieces: 6, pts: 2 }], ['bbbt', { pts: 8 }]] },
  { n: 'Lente l\'escargot', c: '#f6ead2', r: 't', etages: [['ss', { pts: 3 }], ['bbr', { joker: 1 }], ['ffph', { pts: 6 }]] },
  { n: 'Kôr le scarabée', c: '#1b2340', r: 'f', etages: [['bb', { pts: 1, cornes: 1 }], ['ffs', { pts: 2, cornes: 1 }], ['rrrh', { pts: 6 }]] },
  { n: 'Ourg le mammouth', c: '#d8452e', r: 'r', etages: [['bb', { pts: 3 }], ['ssf', { pts: 4 }], ['rrb', { pts: 5 }], ['rrrtp', { pts: 6 }]] },
  { n: 'Pince le crabe', c: '#d8452e', r: 'p', etages: [['bs', { libre: BRUTES }], ['ffr', { fouille: 1, pts: 1 }], ['sssht', { pts: 7 }]] },
  { n: 'Ibis le héron', c: '#f6ead2', r: 'h', etages: [['rb', { pieces: 5 }], ['bbf', { rabais: ['gd', 'brutes'], pts: 2 }], ['rrrpt', { pts: 7 }]] },
  { n: 'Zin le caméléon', c: '#e9b45a', r: 's', etages: [['ff', { libre: FINES }], ['bs', { gratuit: 1, pts: 2 }], ['ssrh', { pts: 7 }]] },
];
export const CONTREES = {
  plaine: { n: 'La Grande Plaine', d: 'Le voyage normal, sans surprise. Idéal pour apprendre.' },
  sel: { n: 'La Mer de Sel', d: 'Le commerce fleurit : vendre une carte rapporte 4 pièces au lieu de 3.' },
  foret: { n: 'La Forêt de Nuit', d: 'Les savants brillent : une série des trois symboles vaut 10 points au lieu de 7.' },
  canyon: { n: 'Le Canyon Rouge', d: 'Les bêtes s\'affrontent : chaque victoire rapporte aussi 2 pièces.' },
};

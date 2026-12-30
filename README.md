# Les Cités Marcheuses

Jeu de cartes pour 3 à 7 joueurs, humains ou gérés par l'ordinateur. Chaque joueur fait grandir une cité sur le dos d'une bête géante : tout le monde choisit une carte en même temps, puis passe sa main au voisin. Trois époques de 6 tours, et la cité qui a le plus de points gagne.

- **TV + téléphones** : la caravane s'affiche sur le grand écran, chacun garde sa main sur son téléphone.
- **Un seul écran** : chacun choisit sa carte à son tour. La partie est gardée dans le navigateur.
- **Quatre contrées** : la Grande Plaine, la Mer de Sel, la Forêt de Nuit et le Canyon Rouge.

## Mettre en ligne

1. **GitHub** : crée un dépôt `marcheuses` et mets-y le contenu de ce dossier (sans `node_modules`).
2. **Cloudflare** : dans « Workers & Pages », crée une application et importe le dépôt.
3. Garde le nom `marcheuses` (identique à `name` dans `wrangler.jsonc`), laisse la commande de build vide, vérifie que la commande de déploiement est `npx wrangler deploy`, puis valide.

## Tester sur son ordinateur

Il faut Node.js 22 ou plus récent : `npm install`, puis `npm run dev`, et ouvre http://localhost:8787. `npm test` vérifie les cartes et les règles, fait jouer des robots et affiche l'équilibre entre les bêtes.

## Où modifier quoi

| Fichier | Contenu |
| --- | --- |
| `public/cartes.js` | Toutes les cartes, les bêtes et les contrées : le fichier à modifier pour équilibrer ou inventer |
| `public/jeu.js` | Les règles, le commerce, les points et les robots |
| `public/dessin.js` | Le dessin des bêtes, des cités, des icônes et des cartes |
| `public/encre.js` | Les quatre encres du style « affiche » |
| `public/effets.js` | Le paysage qui défile et les effets |
| `public/son.js`, `public/musique.mp3` | Les bruitages et la musique (remplaçable par un fichier du même nom) |
| `public/table.js`, `public/ecran.html` | Le grand écran |
| `public/commande.js`, `public/jouer.html` | Le téléphone |
| `public/local.html` | Le mode un seul écran |
| `public/lecon.js`, `public/tuto.html` | Le tutoriel : les étapes et leurs textes |
| `public/tuto.js` | Le moteur du tutoriel |
| `public/eveil.js` | Empêche l'écran de s'éteindre |
| `src/index.js` | Le serveur |

Si tu changes la structure d'une partie sauvegardée ou l'ordre des cartes, augmente `VERSION` dans `public/jeu.js`.

Crédits : musique « March of Empires » par NewPhilodendron68 ; polices Dela Gothic One et Alegreya Sans (SIL Open Font License) ; QR code par `qrcode-generator` de Kazuhiko Arase (licence MIT).

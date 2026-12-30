# GLIDE RUNNER

Endless runner mobile (façon Temple Run / Subway Surfers) : tu dévales une montagne enneigée, une avalanche te poursuit, et tu dois tenir le plus longtemps possible.

**Jouer :** [https://hasnikli.github.io/Glide-runner/](https://hasnikli.github.io/Glide-runner/)

## Jouer

- Téléphone en **portrait**, navigateur.
- **Glisser à gauche / droite** : changer de voie
- **Glisser vers le haut** : sauter (ou sortir de la boule de neige)
- **Glisser vers le bas** : se mettre en boule de neige (obligatoire sous les branches basses)
- En boule : tu as **3 secondes** pour glisser vers le haut, sinon la boule explose, tu perds des pièces et tu es étourdi
- Ramasse les pièces, attrape la **motoneige** pour un boost temporaire (vitesse + invincibilité)
- Si tu restes bloqué ou que tu t’écrases trop, l’avalanche te rattrape

Clavier (test PC) : flèches ou WASD.

Score = distance + pièces. Le meilleur score est sauvegardé dans le navigateur.

### Viralité

- **Défie tes potes** : après un game over, partage un lien du type `?defi=120&de=Lina`. Le défi porte sur la **distance** en mètres. À l’ouverture : *« Lina t’a défié : bats 120 m ! »*
- **Partager le clip** : enregistre les ~11 dernières secondes, avec score et logo (si le navigateur le permet). Sur certains iPhone / Safari, la capture canvas est limitée : le bouton l’indique.
- **Comment jouer** : tutoriel interactif au premier lancement, rejouable depuis l’écran titre.

Aucune pub, aucun achat.

## Lancer en local

```bash
npm install
npm run dev
```

Puis ouvre l’URL affichée (souvent `http://localhost:5173`). Pour un build de prod :

```bash
npm run build
npm run preview
```

## GitHub Pages

Le workflow `.github/workflows/pages.yml` déploie `dist/` à chaque push sur `main`.

Pages est activé avec **Source : GitHub Actions**. Si un déploiement échoue encore, vérifie :

1. Repo GitHub → **Settings** → **Pages**
2. **Source** : **GitHub Actions**
3. Relance le workflow *Deploy GitHub Pages* (onglet Actions) ou pousse sur `main`

URL publique : `https://hasnikli.github.io/Glide-runner/`.

## Architecture

- `src/seasons/` : pack de saison (V1 = hiver / avalanche / motoneige). Les saisons suivantes (glissement de terrain, tsunami, moto, jet ski) pourront remplacer ce pack.
- `src/game/` : boucle, joueur, monde, avalanche, input, audio, partage, clip
- `src/models/` : mascotte et obstacles procéduraux (pas d’assets copyrightés)
- UI 100 % en français

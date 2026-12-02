# Audit du bûcheron — 2 décembre 2026

État audité : commit `46f3bef` (un seul arbre, le bouleau ; pas de travail automatique).

## Le rythme actuel, mesuré

En cliquant sans s'arrêter (geste de 520 ms, bouleau à 5 PV, 1 dégât par coup) :

| Mesure | Valeur |
|---|---|
| Durée d'un arbre (coups + chute + repousse) | 3,7 s |
| Bûches par minute | 33 |
| Deniers par minute (vente auto : 7 bûches → 3 deniers) | 14 |
| **Premier outil (Hache de fer, 120 deniers)** | **8 min 30, environ 700 clics** |
| Deuxième outil (Scie de long, 500 deniers) | environ 35 min |
| Niveau 5 | 25 s |
| Niveau 10 | 2 min 30 |
| Niveau 15 | 11 min |
| Niveau 20 | 52 min |

**Le problème principal, en une phrase :** les récompenses fréquentes (niveaux) ne donnent rien,
et la seule récompense qui change le jeu (un outil) arrive après 700 clics sans rien d'autre à viser.

Cible proposée : une première vraie récompense en moins d'une minute, puis un déblocage toutes les
2 à 4 minutes au début, en espaçant progressivement.

---

## 1. Engagement du joueur

Par ordre de priorité :

1. **Donner du sens aux niveaux** *(critique)*. Aujourd'hui, un niveau ne change rien : une bannière, un
   chiffre. Chaque palier doit débloquer quelque chose de concret (un outil au shop, une essence, un bonus)
   et chaque niveau intermédiaire au moins un petit gain visible (+5 % de dégâts, +1 % de chance de rare…).
2. **Rapprocher la première récompense** *(critique)*. Premier outil vers le niveau 3 ou 4, soit environ une minute.
   Puis un outil par palier (voir la proposition d'échelle plus bas).
3. **Rendre le clic plus réactif** *(élevée)*. Le geste bloque le clic suivant pendant 520 ms : cliquer plus
   vite ne sert à rien, et le joueur le sent. Pistes : raccourcir le blocage (environ 300 ms) en accélérant
   l'animation, ou appliquer les dégâts dès le clic et laisser l'animation suivre.
4. **Donner une raison de varier son rythme** *(moyenne)*. Coup critique sur un bon timing, ou petite série
   (« 3 coups sans pause : +1 dégât »). Ça transforme le clic répétitif en petite compétence.
5. **Le bouleau d'argent ne sert à rien** *(moyenne)*. Il donne une « Écorce d'argent » qui n'est ni affichée,
   ni vendable, ni utilisable. Un rare sans usage ne crée pas d'envie : il faut qu'il serve tout de suite
   (vente chère, ingrédient d'un outil).
6. **La vente est automatique, donc sans décision** *(moyenne, plus tard)*. Les deniers arrivent seuls. Un
   marchand où l'on choisit quoi vendre crée une vraie tension : vendre pour acheter maintenant, ou garder
   pour une recette.

## 2. Système de récompense

1. **Une échelle d'outils débloqués par niveau, visible à l'avance** *(critique, demandé)*.
   Le shop montre tous les outils : ceux du niveau suivant en silhouette avec « Niv. 5 », les autres masqués
   (« ??? »). Le joueur sait toujours ce qui l'attend et à combien de niveaux il est.
2. **Le prochain déblocage toujours affiché sous le compteur** *(critique)*. L'objectif actuel montre
   l'outil suivant en deniers. Il doit montrer le prochain cap : « Niv. 5 : Hache de cuivre », avec une
   jauge de maîtrise jusqu'à ce niveau. Une fois l'outil disponible, l'objectif bascule sur son prix.
3. **Deux tailles de passage de niveau** *(élevée)*. Petit niveau : bannière discrète + le petit bonus gagné.
   Palier de déblocage : moment fort (sceau qui s'imprime, l'outil qui apparaît, son dédié).
4. **Des récoltes variables** *(élevée)*. En plus des bûches, une petite chance de trouvaille par arbre :
   nid d'oiseau, résine, champignon. Peu chers, mais ils cassent la monotonie et alimentent les recettes.
5. **Des bûches par essence** *(élevée, demandé)*. Bûche de bouleau, de chêne, d'if : chacune a son prix et
   sert à ses recettes. Combiné avec les outils, ça donne la boucle « monter → débloquer une essence →
   ses bûches permettent l'outil suivant ».
6. **Un journal de collection** *(plus tard)*. Essences abattues, rares trouvés, outils possédés : un
   tableau à remplir, très efficace pour les joueurs complétionnistes. La chronique s'y prête.

### Proposition d'échelle (à équilibrer)

| Niveau | Déblocage | Recette (shop) |
|---|---|---|
| 1 | Hache de silex (2 dégâts) | — (de départ) |
| 3 | Hache de cuivre (3 dégâts) | 15 bûches de bouleau + 20 deniers |
| 6 | **Chêne** (essence) | — |
| 8 | Hache de bronze (5 dégâts) | 20 bûches de chêne + 60 deniers |
| 12 | Scie de long (planches) | 30 bûches de chêne + 1 écorce d'argent |
| 15 | **If** (essence) | — |
| 18 | Hache de fer (8 dégâts) | 25 bûches d'if + minerai de fer (lien avec le mineur) |

Les recettes croisées (minerai du mineur) n'arrivent qu'en milieu de partie, quand un deuxième métier ouvre.

## 3. Interface

1. **Le panneau de droite répète la scène** *(élevée)*. Niveau (sceau) et maîtrise sont déjà dans l'onglet et
   dans l'objectif. Le panneau devrait devenir **le shop** : l'échelle des outils et des recettes, avec
   l'inventaire juste au-dessus pour voir ce qu'on peut payer.
2. **Inventaire incomplet** *(élevée)*. La ressource rare n'apparaît nulle part ; les ressources des métiers en
   pause brouillent la lecture. Ne montrer que ce qui sert au métier affiché.
3. **Objectif trop petit** *(moyenne)*. Libellés en 10 à 13 px sur fond sombre : lisible de près seulement.
   Agrandir le texte et la jauge, quitte à enlever le sous-titre.
4. **Bas du tronc presque blanc sous le feu** *(faible)*. Le bouleau éclairé sature ; baisser la teinte chaude
   la plus claire de la rampe `birch`.
5. **Raccourcis** *(faible)*. Barre d'espace pour frapper, appui long (déjà prévu comme amélioration du shop).
6. **Onglets des métiers en pause** *(faible)*. Ils sont cliquables mais rien n'y bouge : les griser avec
   « bientôt », ou les masquer tant qu'on travaille le bûcheron.

---

## Les assets générés par le code tiennent-ils la route ?

Oui pour la plus grande partie du contenu à venir, à condition de bien choisir la technique :

- **Les essences d'arbres** : idéal. Une essence = une rampe d'écorce, une rampe de feuillage et une
  silhouette (`look` dans `jobs.js`). Ajouter le chêne et l'if coûte quelques lignes, et les variantes rares
  sont un simple changement de rampe.
- **Les bûches par essence** : idéal aussi. La même icône de bûche, recolorée avec la rampe de l'essence
  (échange de palette). Une icône dessinée, autant de variantes que d'essences.
- **Les outils** : les icônes 12×12 en lettres restent faisables jusqu'à quelques dizaines (environ 10 minutes
  chacune pour un agent). Une hache de cuivre, de bronze ou de fer = la même hache, métal recoloré.
- **Là où ça coince** : beaucoup d'objets vraiment différents (objets de quête, mobilier, personnages variés).
  À ce moment-là, la bonne solution est un pack d'icônes pixel art (CC0 ou payant) **repassé dans nos rampes
  de couleurs**, pour garder la cohérence.

Point de vocabulaire : il n'y a presque pas de CSS dans les assets. Le CSS ne sert qu'aux cadres de
l'interface ; tout le reste est du pixel art calculé (moteur d'éclairage) ou des grilles de lettres.

---

## Mis en place le 2 décembre (commit suivant cet audit)

- Forge en échelle : 5 haches débloquées aux niveaux 1, 3, 6, 10 et 15, payées en bûches de bouleau,
  résine et écorce d'argent. Le shop montre l'outil suivant en clair, le suivant en silhouette, le reste en « ??? ».
- Objectif sous le compteur : « Niv. X · encore N niveaux » tant que l'outil est verrouillé, puis sa recette,
  puis « Prêt à forger ! » (clic = forger).
- Chaque niveau donne +1 % de coup net (×2 dégâts, « Coup net ! » doré et son dédié). Deux tailles de passage
  de niveau : petite bannière en bas pour un niveau ordinaire, grande bannière + fanfare pour un palier.
- Bouleau à 10 PV ; résine sur 12 % des arbres ; arbre rare garanti au plus tard au 100e arbre.
- Geste 1,6 fois plus rapide (clic suivant après ~325 ms) ; barre d'espace pour frapper.
- Panneau de droite : besace du métier (bûches, résine, écorce) au-dessus de la forge ; autres métiers grisés « bientôt ».
- Rythme mesuré en jeu (clics continus) : hache de cuivre forgée à 37 s, hache de bronze à 1 min 41.

## Talents et Frénésie (2 décembre, suite)

- Chaque niveau donne 1 point de talent (le coup net n'augmente plus tout seul avec le niveau).
- Arbre du bûcheron, sur le modèle commun à tous les métiers (Puissance, Rendement, Flair, Élan) :
  Bras solide, Œil du bûcheron, Coup puissant · Débitage · Résinier, Œil d'argent · Frénésie, Souffle, Ferveur.
- Élan : +1 par coup, +3 par arbre, retombe de 8/s après 0,9 s sans frapper (la chute d'un arbre ne compte pas).
  Plein → Frénésie 5 s : dégâts ×2, geste ×1,4, hache en flammes, bords de la scène embrasés.
  Mesuré en jeu : première Frénésie après environ 35 s de frappe continue.
- Pour les autres métiers, la même jauge prendra un autre nom : Filon (mineur), Banc de poissons (pêcheur), Belle saison (paysan).

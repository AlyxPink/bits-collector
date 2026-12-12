# Prestige Tree, ou comment faire changer la bonne décision

Analyse de **Prestige Tree Rewritten 1.3, patch 1**, [révision cec9198 de Jacorb][repo]. Le jeu a évolué. Un souvenir d’une autre version peut être exact et différer de ce document.

**Ma lecture du jeu.** Le joueur apprend à faire monter un nombre, découvre à quel moment cette méthode cesse d’être rentable, puis trouve ailleurs de quoi la rendre démesurément puissante. Il finit par déléguer la méthode. Bien plus tard, une règle change et il a de nouveau une raison de s’y intéresser. Le plaisir vient en grande partie de pouvoir reconnaître, au milieu de nombres absurdes, un obstacle qui prenait une minute et que la machine traverse maintenant toute seule.

Trois niveaux de preuve sont employés ici. Les liens renvoient au code et au [guide intégré écrit pour les joueurs][guide]. Les chronos du début viennent d’expériences sur le moteur original. Pour la suite, j’ai suivi les conditions, effets, réinitialisations et conseils du guide jusqu’à la fin. **Je n’ai pas joué la campagne de bout en bout.** Les interprétations de ce qui rend un passage intéressant restent à tester avec des joueurs.

- [Les premières décisions mesurées](#1-les-premières-décisions-mesurées)
- [Les deux branches et le premier retour en arrière](#2-les-deux-branches-et-le-premier-retour-en-arrière)
- [Ce qui produit les accélérations](#3-ce-qui-produit-les-accélérations)
- [Ce que le jeu retire au joueur](#4-ce-que-le-jeu-retire-au-joueur)
- [La campagne, du premier prestige aux civilisations](#5-la-campagne-du-premier-prestige-aux-civilisations)
- [Comment le joueur lit la progression](#6-comment-le-joueur-lit-la-progression)
- [Confrontation avec First Light](#7-confrontation-avec-first-light)
- [Protocoles et reproduction des expériences](prestige-tree-experiments.md)

## 1. Les premières décisions mesurées

Au départ, **10 points, 0 par seconde**. Le premier prestige est déjà possible. Il donne 1 point de prestige (PP) et ramène le score à zéro. Dépenser ce PP dans *Begin* démarre la production à 1 point/s. Dix secondes après, le joueur peut à nouveau prendre 1 PP. Cette fois, *Prestige Boost* est accessible. Il coûte **1 PP** en partie normale, 10 dans la variante Mastery. Avec zéro PP restant, on passe déjà à √2 points/s. [État initial et débit][mod] · [Prestige et achats][p] · [Résolution du reset][reset]

Le même bouton vient de servir à démarrer, puis à accélérer. Trois effets entrent en jeu très vite.

1. **Les petits resets paient mieux à court terme.** Sans bonus, on gagne la partie entière de √(points / 10). Il faut 10, 40, 90, 160 puis 250 points pour recevoir 1, 2, 3, 4 puis 5 PP d’un coup. À débit fixe, quatre fois l’attente ne paie que le double.
2. **L’argent non dépensé a un rendement.** Avec *Prestige Boost*, le multiplicateur vaut initialement √(PP en poche + 2). Enchaîner les premiers resets à 10 points prend environ 7,1 puis 5,8 puis 5,0 secondes. Le joueur sent l’accélération en retrouvant le même seuil.
3. **La dépense crée une raison de laisser tourner.** *Self-Synergy* coûte 5 PP et multiplie le débit par `1 + log10(points + 1)^0,75`. Le score repartant à zéro à chaque prestige, ce bonus aussi repart de ×1. Le joueur qui vient d’apprendre à faire des cycles courts découvre une raison de prolonger le suivant. [Formules de gain][gain] · [Effets des deux achats][pboost]

### Quand faut-il arrêter de faire du prestige ?

Même départ pour tous les essais. Achat immédiat de *Begin*, puis de *Prestige Boost* à 10 s. Ensuite, on fait le nombre indiqué de resets supplémentaires, on achète *Self-Synergy* dès 5 PP, puis on laisse monter le score jusqu’à 200. [Protocole A](prestige-tree-experiments.md#protocole-a)

| Resets supplémentaires | Fin de la préparation | Premier passage à 200 | Débit à 200 |
| --- | ---: | ---: | ---: |
| Aucun | 10,00 s | 151,45 s | 1,41/s |
| 1 à 40 points | 38,30 s | 138,35 s | 2,00/s |
| 5 à 10 points | 36,55 s | 91,90 s | 4,06/s |
| 9 à 10 points | 49,70 s | **81,65 s** | 7,03/s |
| 20 à 10 points | 70,15 s | 89,15 s | 11,83/s |
| 30 à 10 points | 83,20 s | 98,30 s | 14,91/s |

Le joueur à 30 resets a le plus beau compteur. Celui à 9 a déjà ouvert la branche suivante avant que l’autre ait fini de préparer sa tentative. Neuf est le meilleur essai de cette table. D’autres politiques existent.

Ce résultat nuance deux intuitions. D’abord, PT récompense effectivement la répétition au début, parfois beaucoup. Ensuite, la stratégie apparaît avant le premier embranchement. **La valeur du prochain reset dépend de ce qu’on cherche à atteindre.** Afficher seulement le meilleur gain par seconde masquerait cette décision.

## 2. Les deux branches et le premier retour en arrière

### Un choix temporaire dont on peut prévoir la sortie

Après le premier prestige, *Boosters* et *Generators* deviennent visibles. Chacun demande initialement 200 points. Prendre l’un multiplie par 5 000 le seuil de celui qui reste fermé. L’autre demande alors **1 000 000** de points, tandis que le deuxième exemplaire de la branche choisie demande **1 000** points à ce stade. Le jeu présente donc simultanément une petite marche et une destination beaucoup plus lointaine. [Boosters][b] · [Generators][g] · [Ordre des déblocages][reset]

Le prix du choix est un détour. Les deux chemins finissent par se rejoindre. Le guide autorise explicitement le choix par préférence de rythme. Il conseille aussi de prévoir de quoi racheter des niveaux après une dépense. [Guide du deuxième étage][guide2]

| Premier achat | Ce que le joueur observe | Conséquence |
| --- | --- | --- |
| 1 Booster | ×2 sur la production de points avant les autres bonus | Le bénéfice est présent dès la reprise. |
| 1 Generator | +1 Generator Power/s, multiplicateur initial `(1 + puissance)^(1/3)` | Le bénéfice grandit pendant la reconstruction. Après 7 s sans remise à zéro de cette puissance, il atteint ×2. |

Un prestige P conserve la puissance des générateurs. Un reset B ou G la remet à zéro dans le régime initial. Le choix du moment où l’on prend un niveau a donc un coût supplémentaire sur la route G. [Effet B][beff] · [Accumulation et reset de puissance][geff] · [Étages affectés][reset]

### Ce qu’on refait réellement

En partant du même état à 81,65 s, j’ai pris B ou G. Dans les deux cas, je retrouve 10 points et je dois racheter *Begin*. Je répète exactement la préparation de neuf resets, puis je vise le deuxième niveau. Les temps ci-dessous partent de l’achat de la branche.

| Route | Fin de la préparation | Retour à 200 | Arrivée à 1 000 |
| --- | ---: | ---: | ---: |
| B | 22,70 s | 37,25 s | 84,75 s |
| G | 21,05 s | 30,80 s | 57,55 s |

Le seuil qui prenait 81,65 s revient en moins de la moitié du temps. Le reset permet de **rejouer une distance connue avec une vitesse différente**. G gagne dans cet essai qui laisse la puissance s’accumuler. Une route avec davantage de resets B/G ou d’autres dépenses exige une comparaison distincte.

L’étage précédent change aussi de contenu. Le succès obtenu en ouvrant B ou G ajoute 10 % au débit et rend disponible une nouvelle série d’achats P, avec leurs prérequis locaux. On peut notamment améliorer le gain de PP, faire compter le nombre d’améliorations et utiliser le score pour augmenter le gain de PP. Le premier retour sert à reconstruire **et** à découvrir. [Succès 21 et 23][ach] · [Deuxième série de Prestige][p2]

### Quand dépenser peut faire reculer

À 3 Boosters, *BP Combo* coûte ces 3 Boosters. Dans le cas simple, l’effet direct tombe de ×8 à ×1. En échange, le gain de PP est multiplié par `1 + √3 ≈ 2,73`, car le calcul regarde le **record** de Boosters. Le prix du Booster suivant dépend du **stock courant**. À score encore élevé, on peut immédiatement récupérer un niveau. Le reset associé rend les suivants plus coûteux en temps. [Achat et record][bp] · [Débit B][beff] · [Déduction du prix][spend] · [Coût du prochain niveau][gain]

C’est une décision qu’un indicateur « achat disponible » ne peut pas prendre à la place du joueur. Conserver les trois pour atteindre un seuil proche, préparer un achat qui accélère les prochains cycles, ou attendre de pouvoir reconstruire confortablement sont trois intentions distinctes.

## 3. Ce qui produit les accélérations

### Les monnaies posent des questions différentes

| Modèle | Exemples | Question utile |
| --- | --- | --- |
| Gain de prestige variable, `normal` | Prestige, Enhance, Quirks | Combien de plus rapporterait un cycle plus long ? |
| Niveau à seuil croissant, `static` | Boosters, Time, Space | Quel autre système me permettra d’acheter le prochain niveau ? |
| Règle particulière, `custom` | Honour, Energy, Robots | Quelles conditions dois-je réunir ensemble ? |

Avant les réductions et les changements tardifs, le seuil B suit `200 × 5^(B^1,25)` après ouverture. Le bonus suit `2^B`. Le prix finit par distancer la récompense directe. Continuer à investir sur cet axe devient lent. Modifier la base, abaisser le coût ou faire produire les PP autrement acquiert alors de la valeur. [Calculs communs][gain] · [Paramètres B][b]

### Une amélioration peut changer la valeur de toutes les précédentes

Prenons une boucle précise, une fois les deux branches ouvertes et les achats correspondants effectués.

1. *Cross-Contamination* ajoute à la **base** des Boosters une quantité liée aux Generators. À 9 G, ce terme vaut 1/3 en l’absence d’autres bonus. À 10 B, passer de la base 2 à 2 + 1/3 multiplie l’effet par environ **4,67**. À 20 B, le même changement vaut **21,82**. [Formule B12][crossb]
2. *I Need More!* fait l’opération symétrique sur la base de production G. Dépenser ses B diminue maintenant aussi un moteur voisin. [Formule G12][crossg]
3. *Double Reversal*, acheté avec la puissance G, utilise les B pour renforcer *Reverse Prestige Boost*. Le score donne alors plus de PP, lesquels augmentent le débit via *Prestige Boost*. Le joueur peut agir dans G pour améliorer une formule de P grâce à B. [G23][reversal] · [P23][p2] · [Débit global][mod]

Le dessin de l’arbre indique les familles de déblocages. Le calcul du score forme des boucles. C’est pourquoi le meilleur investissement se déplace même quand le joueur poursuit toujours le même nombre.

### Trois formes de ralentissement

- **Prix croissant.** Le prochain B devient lointain. Un bâtiment de Space peut réduire le prix des B et G. Une baisse du coût peut franchir un seuil immédiatement, alors qu’un petit bonus de débit laisserait encore attendre. [B et G][b] · [Space][space]
- **Production plafonnée.** Time Energy monte jusqu’à une limite. Elle amplifie points et PP. Augmenter son débit en étant déjà au plafond a peu d’intérêt pendant ce cycle. Relever la limite ou accélérer les cycles suivants répond à deux problèmes différents. [Time][time]
- **Rendement décroissant.** Au-delà d’un seuil, *Prestige Boost* passe à une progression logarithmique. La récompense de *Descension* remplace cette formule par une compression de l’exposant. Le texte du défi parle de plafond dur, le code laisse déjà progresser lentement avant la victoire. [Défi][desc] · [Deux régimes][caps] · [Application mathématique][capfn]

Un ralentissement devient intéressant quand le joueur peut en identifier la cause, agir sur une autre variable et constater la reprise. Le guide recommande aussi parfois d’accumuler davantage puis de réessayer. PT contient de vraies périodes d’attente.

## 4. Ce que le jeu retire au joueur

**Faut-il revenir dans les anciens nœuds en dehors de Hindrance ? Oui.** La fréquence et la raison changent. Les premiers étages demandent de recommencer des achats. Plus tard, les gains arrivent en arrière-plan et quelques événements justifient un retour ciblé.

| Progression normale, hors exceptions | Ce qui disparaît du travail courant |
| --- | --- |
| 8 B ou 8 G | Les améliorations P survivent au reset de la branche correspondante. |
| 10 G | Chaque seconde fournit 100 % du gain potentiel de prestige. On peut conserver son score et accumuler des PP en même temps. |
| 15 B ou 15 G | Plusieurs niveaux accessibles s’achètent ensemble. |
| 2, 3 puis 4 Time Capsules | Sur un reset Time, on garde d’abord les paliers B/G puis les achats P. À 4, les achats B survivent aux resets ordinaires des étages supérieurs. |
| 5 puis 8 Time Capsules | Le joueur peut activer les resets automatiques B. Ensuite ces resets n’effacent plus la progression inférieure. Space fait le pendant pour G. |
| 2, 3 puis 4 Quirks cumulés | Conservation élargie des paliers, achats groupés Time/Space, Enhance passif, puis conservation d’achats et de bâtiments sous conditions. |
| 6, 10 puis 25 Quirks cumulés | Automatisation de Time et Space, ouverture de Hindrance et automatisation de Super Boosters, puis suppression des pertes des trois resets. |

[Conditions de conservation P][p] · [Paliers B][bp] · [Paliers G][gm] · [Time][tm] · [Space][sm] · [Quirks][qm] · [Ordre des opérations][loop]. Certains succès anticipent ces effets. Des défis et Mastery en suspendent certains.

Ces récompenses ont des effets différents. Grouper des achats économise des clics. Automatiser un reset délègue sa date et peut casser une tentative longue. Supprimer sa perte permet ensuite de le laisser activé. Produire passivement fait coexister deux objectifs jusque-là concurrents. **Une amélioration de confort peut donc changer le calcul stratégique.**

Trois retours méritent d’être distingués lors d’un test de jeu.

- **Reconstruction.** Racheter *Begin* après le premier Booster montre l’accélération. La dixième reconstruction identique a moins à apprendre au joueur.
- **Nouvelle possibilité.** L’arrivée de l’autre branche révèle des achats croisés. Bien plus tard, le [guide Honour][guide6] conseille expressément de retourner dans P pour découvrir des améliorations.
- **Exception volontaire.** Une condition d’Imperium demande beaucoup de puissance G avec un record de B nul sur le cycle. Il faut comprendre quel reset efface ce record et suspendre l’automatisation correspondante. C’est une énigme de préparation en dehors du menu Hindrance. [Primal Instincts][primal] · [Conseil du guide][guide6]

## 5. La campagne, du premier prestige aux civilisations

### La taille réelle et la manière dont elle se révèle

Le registre du jeu contient **28 couches de progression sur 7 étages**, en comptant les étages comme le guide. À côté figurent les succès, les ralentissements et l’automatisation. On trouve **172 améliorations, 52 entrées d’achats spéciaux ou renouvelables, 85 paliers, 9 défis et 80 succès**. Ces nombres comptent des entrées du moteur. Une entrée peut gérer une mécanique entière, un achat répétable ou un sort. [Décompte et méthode](prestige-tree-experiments.md#inventaire)

| Étage | Couches | Question qui s’ajoute |
| --- | --- | --- |
| 1 | Prestige | Quand couper une tentative ? |
| 2 | Boosters, Generators | Quelle vitesse de reconstruction privilégier ? |
| 3 | Time, Enhance, Space, Super Boosters, Super Generators | Quelle ancienne limite lever en premier ? |
| 4 | Quirks, Hindrance, Solarity, Subspace | Quel détour ou quelle contrainte débloque la prochaine accélération ? |
| 5 | Magic, Balance, Phantom Souls, puis Energy et Neurons | Quand concentrer ses ressources, quand les répartir ? |
| 6 | Honour, Nebula, Hyperspace, Imperium, puis Ideas et Robots | Quels systèmes spécialisés faut-il combiner pour le prochain objectif ? |
| 7 | Mastery, Gears, Machines, AI, Civilizations | Quelle partie du jeu reconstruire ou reconfigurer pour amplifier les autres ? |

**La hauteur ne donne pas la chronologie.** Energy et Neurons, à l’étage 5, deviennent visibles après Machines, à l’étage 7. Le joueur découvre que la carte qu’il croyait terminée a encore de la place. [Visibilité Energy][energy] · [Visibilité Neurons][neurons] · [Ordre des chapitres du guide][guide7]

### Étage 3 — choisir quelle corvée éliminer

Les trois premières voies ont une exigence de base de 10¹²⁰ points. L’ordre d’ouverture porte celle de la deuxième à 10³⁰⁰ et celle de la troisième aux alentours de 10⁶⁰⁰ avant corrections. *Reverting Time* peut ensuite ramener Time au régime du premier choix. La pénalité devient elle-même un problème que le joueur peut résoudre. [Time][time] · [Enhance][enhance] · [Space][space] · [Reverting Time][revert]

- **Time** accumule une énergie plafonnée et finit par prendre en charge les Boosters.
- **Enhance** alimente les deux branches. Ses paliers à 2, 5 et 25 protègent progressivement les acquis lors de ses resets. Le guide le recommande pour atteindre rapidement ces protections.
- **Space** libère les Generators et introduit un budget d’emplacements. Avoir assez de puissance pour construire plusieurs bâtiments laisse encore à choisir lesquels méritent la place. Le premier bâtiment accélère la production, le deuxième modifie les bases, le troisième réduit les coûts. Un nouvel objectif peut changer l’allocation souhaitée.
- **Super Boosters et Super Generators** prennent les quantités de B et G comme conditions initiales, respectivement 100 et 200 avant modificateurs. Ces anciennes monnaies deviennent des objectifs de progression à part entière. Deux couches sans grille d’améliorations propre peuvent ainsi avoir un rôle décisif.

[Guide de l’étage 3][guide3] · [Paliers Enhance][em] · [Bâtiments][build] · [Super Boosters et Super Generators][super]

### Étage 4 — apprendre à faire exprès de jouer autrement

Quirks dépend de la puissance G, Hindrance de Time Energy. Dix Quirks cumulés ouvrent les Hindrances. La première victoire rend accessibles des améliorations de Quirks. On peut alors revenir mieux équipé pour le défi suivant. L’intérêt est dans l’aller-retour entre préparation libre, tentative sous contrainte et récompense extérieure. [Entrée H][h] · [Entrée Q][q] · [Paliers Q][qm] · [Guide des défis][guide4]

| Défi | Habitude perturbée | Réponse possible |
| --- | --- | --- |
| *Upgrade Desert* | Au premier passage, les achats de P et B sont effacés malgré la conservation. Chaque achat renchérit les suivants de sa famille. | Sélectionner les achats qui portent le reste du système. La victoire à 10¹³²⁵ points ouvre les améliorations Q. |
| *Speed Demon* | Les bases B et G diminuent avec le temps. | Préparer une reconstruction courte, ou sortir et renforcer sa position de départ. |
| *Out of Room* | Les bâtiments sont réattribués avec un dixième de l’espace et une puissance réduite. La cible est la puissance G. | Réévaluer les bâtiments selon ce qu’ils apportent à G. |
| *Descension* | Seuls quelques effets alimentent encore les points. | Le bâtiment primaire de Space, habituellement en concurrence avec les autres, devient central. |
| *Timeless* | Le défi peut être réussi plusieurs fois, avec une limite qui évolue. | Tester une nouvelle tentative après chaque accélération extérieure. |

[Règles et récompenses][challenges] · [Prix sous contrainte][hprice]. Dans *Upgrade Desert*, après un seul achat P, un autre achat P dont le coût de base vaut 1 passe à `(10 × 1)^5 = 100 000`. L’ordre devient perceptible dès la deuxième décision.

Les deux dynamiques coexistent même hors défi. Pour *Quirk Central*, le prix de base suit `100 × (temps + 1)^1,2`. Un reset Q remet à zéro le temps **et** l’énergie qui paie cet achat. Le joueur cherche à faire croître son énergie plus vite que le prix. *Solarity* favorise ensuite les cycles actifs, *Subspace* l’accumulation. L’automatisation des bâtiments obtenue dans Q allège le coût des retours. [Prix Q][qprice] · [Production Q][q] · [Guide Solarity et Subspace][guide4]

### Étages 5 et 6 — faire se rencontrer des rythmes différents

**Magic, Balance et Phantom Souls.** Magic convertit une ressource en effets temporaires et en Hexes. Le guide commence par un sort sur Time, puis recommande de superposer les sorts quand les cycles raccourcissent. Balance répartit la production entre deux pôles. Pour garder les deux stocks proches, le guide suggère de passer d’une extrémité à l’autre. Un état final équilibré peut venir d’une conduite très asymétrique. Phantom Souls ouvre des Wraiths qui renvoient à de nouvelles Hindrances, dont *Central Madness* où le réglage de Balance intervient. [Guide de l’étage 5][guide5] · [Sorts][magic] · [Défis tardifs][lateh]

**Honour.** Le premier reset exige à la fois 10¹⁵⁰ Magic et 10¹⁷⁹ Balance Energy. Dépasser énormément l’un ne suffit pas si l’autre manque. Une fois les deux seuils atteints, le gain multiplie deux contributions à exposants faibles. La première question est de combler un manque. La suivante est de savoir où gagner le plus par unité de temps. Honour revient jusque dans Prestige avec des achats à découvrir sous conditions. [Formule et admissibilité][honour] · [Exemple P14][pboost]

**Nebula, Hyperspace et Imperium.** Nebula accumule des poussières et offre des effets secondaires à sélectionner. Le guide conseille une combinaison pour le score et une autre pour Space Energy. Hyperspace permet de privilégier certains bâtiments. Imperium en ajoute de nouveaux et rouvre des grilles anciennes. La construction qui augmente Hyperspace Energy devient précieuse quand on vise cette monnaie, puis peut perdre sa priorité. C’est une raison de conserver plusieurs configurations viables. [Guide de l’étage 6][guide6] · [Bâtiment nonaire][nonary]

### Mastery — rejouer avec une autre compréhension

Le premier seuil de Mastery est de 100 Phantom Souls. À 2 Mastery, la première tentative concerne P. Le joueur sélectionne la couche sur l’arbre. Une réinitialisation de rang 7 lance la tentative avec un ensemble restreint de couches actives. Les objectifs sont propres à chaque couche, avec **19 cibles** et des dépendances particulières. Hindrance requiert par exemple Quirks. [Entrée Mastery][ma] · [Sélection et objectifs][master] · [Filtrage][filter]

Le jeu modifie aussi les calculs pendant la tentative. Dans P, l’exposant du gain passe de 0,5 à 0,75, les premiers achats coûtent davantage, *Self-Synergy* prend une puissance considérable et la génération passive de PP est suspendue pendant cette tentative. Les règles renforcées liées au statut maîtrisé demeurent ensuite. Le joueur reconnaît le rôle de ses premiers achats et doit réapprendre leur valeur relative. [Prestige][p] · [Self-Synergy][pboost]

### Gears et Machines — comparer puis changer d’avis

Gears donne un exemple où l’on peut raisonner sur deux améliorations aux unités différentes. La vitesse dépend de la racine carrée de l’énergie cinétique. Le rayon est proportionnel à la taille des dents. À paramètres comparables et sur une même durée d’accumulation, multiplier le gain d’énergie par X concurrence une division de taille par Y. Le guide utilise le critère **X > Y²** pour préférer l’énergie. La décision repose sur la relation entre les chiffres affichés. [Formules de rotation][gears] · [Conseil de comparaison][guide7]

Machines ajoute un choix de composants. Le guide conseille d’abord le CPU pour l’économie interne, le Port pour Gears et les ponts pour le score. Le succès *Breaching the Barriers* permet deux composants actifs et élève l’effet de Northbridge au cube. Le classement conseillé des ponts s’inverse. Un succès peut transformer une contrainte de configuration. [Carte mère][machine] · [Succès 133][ach133]

### L’extension de l’arbre et la fin

1. **Energy ou Neurons.** Les resets Energy changent le type de Watts produit. Stocker ou relâcher l’énergie change le rendement. *The Brain* coupe notamment Boosters, Generators et *Prestige Boost*. Son objectif technique est infini. On y entre pour produire des signaux et des pensées. Le jeu réutilise la structure d’un défi pour créer un mode de production. [Guide de l’extension][guide7] · [The Brain][brain]
2. **Ideas et Robots.** Ideas demande des pensées et oblige au début à reprendre la production neuronale. Les paliers rendent ensuite certaines opérations groupées ou automatiques. Robots répartit des unités entre cinq fonctions. À 100 Robots cumulés, les types de Watts non sélectionnés se produisent eux aussi, plus lentement. Une contrainte de la branche précédente vient de changer. [Ideas][ideas] · [Robots][robots]
3. **AI.** Les réseaux demandent des ressources de plusieurs branches. La grille de seize améliorations a une capacité limitée, extensible grâce aux réseaux. Effacer sa sélection déclenche un reset AI. Le premier nœud améliore les réseaux neuronaux et ouvre un palier. Le joueur fabrique donc une partie de son propre nouvel arbre. [Capacité et nœuds][ai] · [Réseaux et reconfiguration][net]
4. **Civilizations.** La population répartie entre cinq civilisations améliore notamment les bâtiments d’Hyperspace, le coût des pensées, les signaux, la production mécanique, les Super Boosters et les réseaux neuronaux. La dernière couche envoie le joueur vers des systèmes d’âges très différents. [Effets des civilisations][civ]

La victoire est testée sur **le score courant** à `10^(3,14 × 10^16)` points, soit un 1 suivi de 31 400 000 000 000 000 zéros. Le jeu s’interrompt à la victoire, puis permet de continuer. Le nombre annoncé dès le départ reste le critère de fin. [Objectif][mod] · [Victoire][loop] · [Jeu libre][filter]

## 6. Comment le joueur lit la progression

Trois horizons restent présents. L’en-tête annonce la fin, le score et son débit. L’arbre montre les destinations qui apparaissent progressivement. Le panneau courant indique le gain accessible, les prix et les effets. Un nombre final inconcevable reste compatible avec une décision que l’on peut prendre dans cinq secondes. [En-tête][header] · [Seuil suivant][gain] · [Exemple G][geff]

- **La variation enseigne.** Un compteur à 1/s, puis 1,41/s, puis 2/s est compréhensible parce que le seuil de 10 revient. Un reset montre simultanément une perte et la nouvelle vitesse de reprise. Le moteur programme une mise à jour toutes les 50 ms et intègre le temps écoulé. La fluidité perçue dépend aussi de la fréquence des changements significatifs et de la précision du texte. [Boucle de temps][tick]
- **Une alerte dirige le regard.** Le moteur filtre les achats déjà automatisés, les couches consultées et plusieurs catégories paramétrables. Il signale aussi des conditions de découverte satisfaites. Une lumière ne prouve aucune rentabilité. [Notifications de l’arbre][notify]
- **Le texte peut révéler plusieurs profondeurs.** Le joueur voit le rôle, l’effet actuel et, dans certains cas, une formule détaillée. Le guide se débloque par progression. Il donne parfois jusqu’à l’ordre des achats. C’est utile pour se débloquer et susceptible de retirer le plaisir de chercher si le conseil arrive trop tôt. [Exemple de formule][pboost] · [Aide progressive][guide]
- **Le souvenir de simplicité mérite une nuance.** La version étudiée utilise des sous-onglets, notamment dans Quirks et Machines. Elle comporte aussi des rachats répétitifs et des fenêtres temporelles. Le format desktop de Bits Collector peut garder toutes les décisions d’un nœud visibles ensemble, avec des essais sans réflexes obligatoires. [Quirks][q] · [Machines][machine]

Ce qui reste stable pendant que les thèmes deviennent improbables, c’est la possibilité d’expliquer un progrès en une phrase. « J’ai plus de G, donc chacun de mes B vaut davantage. » « J’ai automatisé Space, donc je peux tenter cette contrainte sans tout replacer. » « J’ai changé de civilisation pour renforcer une vieille branche. » Si la seule explication disponible est « j’ai tout acheté », la quantité de contenu cache peut-être une décision manquante.

## 7. Confrontation avec First Light

Cette partie concerne Bits Collector au commit local `cf436d3`. Les pistes ci-dessous restent des hypothèses de conception. Aucune règle du jeu n’a changé dans cette étude.

### Ce que montre le test « je clique sur ce qui s’allume »

Après l’ouverture commune de [First Light](first-light.md), j’ai comparé des comportements qui tentent une action par seconde. Les 36 ordres d’ouverture sont représentés. Le test aléatoire emploie cinq graines par ordre. Les réglages, l’automatisation et le choix d’achat diffèrent entre politiques. [Protocoles B et C](prestige-tree-experiments.md#protocole-b)

| Politique | Essais | Premier écho possible, médiane | Milliard strictement avant l’écho possible | Médiane entre dernier mélange et écho possible |
| --- | ---: | ---: | ---: | ---: |
| Achats unitaires au hasard, réglages par défaut | 180 | 17 min 43 s | 180/180 | 203 s |
| Rotation simple du simulateur, réglages par défaut | 36 | 17 min 37 s | 36/36 | 186 s |
| Priorité à l’expérience la plus récente | 36 | 5 min 17 s | 6/36 | 14 s |

**La stratégie fait déjà gagner du temps. On peut pourtant terminer l’étape sans découvrir pourquoi.** Dans ces essais, l’écart entre les deux premières médianes est de six secondes. L’écart avec la troisième dépasse douze minutes. Le troisième profil change plusieurs choses à la fois, dont le routage et l’automatisation. Ces mesures n’isolent donc pas l’effet d’un seul levier.

Le test aléatoire connaît le départ, ouvre une branche dès que possible et choisit toujours un achat légal s’il en existe. Il ne simule ni les hésitations, ni les erreurs de navigation, ni les rafales de clics d’un humain. Les médianes des deux jeux ne sont pas directement comparables. Les 200 points de PT correspondent au premier embranchement, l’écho à toute l’étape actuelle de Bits Collector.

### Pourquoi le milliard raconte une autre histoire que l’écho

- Le [bandeau](../src/lib/game/goals.ts) cumule les bits sur toute la vie de la sauvegarde. Dans PT, le score affiché comme condition finale doit être atteint au cours d’une tentative.
- Dans [le calcul du score](../src/lib/game/engine.ts), chaque unité de débit RVB brut vaut huit bits/s. Les mélanges en prélèvent une partie pour produire leurs propres ressources. Le score crédite toujours le débit brut et ajoute la valeur des mélanges. Le prélèvement pèse sur les stocks réinvestissables, son coût immédiat en score est faible.
- Pour chaque mélange, l’entrée est proportionnelle au plus petit débit de la paire. Le premier écho demande 1,5 million d’unités **produites** de chacun des trois mélanges, une fenêtre remplie de 30 secondes et des moyennes RVB natives positives. Les unités dépensées comptent. Le milliard ne figure pas dans cette condition. [Contrat de l’écho](first-light.md#recording-contract)

Exemple théorique à routage fixe de 20 %, sans modificateurs de rendement. Avec R = 100, G = 10 et B = 10, les trois mélanges reçoivent chacun 2 unités/s. Doubler R ajoute 800 bits/s via le terme RVB brut et **ne change aucune des trois entrées**. Doubler G seul augmente l’entrée du jaune, puis le bleu reste limitant pour les deux autres. Doubler G et B fait passer les trois à 4. Le joueur peut donc sincèrement voir le compteur s’emballer sans se rapprocher plus vite de son écho.

Un contrôle supplémentaire confirme la séparation. En suivant la rotation simple jusqu’au dernier mélange puis en cessant tous les achats et réglages, les 36 parcours ont atteint le milliard, aucun n’a rendu l’écho disponible en quatre heures simulées depuis l’allumage. Les achats continuent à compter. Leur sélection est souvent trop peu discriminante dans les essais précédents.

### Où le rythme se perd

| Moment | Ce qui existe déjà | Question de conception |
| --- | --- | --- |
| Collection | Le premier cycle permet d’acheter un Clock, le suivant de financer Momentum. La première couleur arrive vers 32 s dans le parcours simulé. | Le joueur a-t-il eu le temps de voir un arbitrage entre encaisser et pousser avant que la collecte devienne automatique ? |
| Première primaire | Les seuils de 160, 28 000 et 520 000 imposent un ordre temporaire. | Qu’a-t-on appris de propre à la couleur choisie quand la suivante arrive ? |
| Réunion des couleurs | La chaleur rouge peut favoriser le vert, le vert peut prêter des cellules au bleu, le bleu peut financer du rouge. | Dans quel état une dépense habituellement bonne devient-elle moins utile que le détour par une autre couleur ? |
| Mélanges | Le minimum de deux débits fixe le flux. On peut produire les trois en parallèle sans changer les réglages. | Le joueur sait-il quelle paire ralentit l’écho et quelle action modifierait ce diagnostic ? |
| Enregistrement | Le joueur conserve ses achats permanents, perd ses niveaux de machines et rejoue une fraction de sa production. | Quel choix du deuxième parcours devient meilleur **à cause du profil** de l’écho enregistré ? |
| Automatisation | Le palier dépend du premier générateur local. Auto achète ce seul générateur, une fois par seconde si son prix ne dépasse pas 45 % des fonds. | Quelle tâche peut-on considérer comme réellement terminée quand on passe au nœud suivant ? |

[Économie et interactions actuelles](first-light.md#what-feeds-what) · [Moteur](../src/lib/game/engine.ts) · [Cadence du simulateur](simulation.md)

### Premier essai de conception à discuter

Je commencerais par la question **« quelle couleur ai-je intérêt à enregistrer, et qu’est-ce que je ferai différemment ensuite ? »**. C’est la promesse propre à Bits Collector. Le joueur a besoin d’expérimenter cette combinaison avant de considérer la campagne terminée.

1. **Rendre le frein observable.** Comparer, sur une même sauvegarde, le gain de bits/s et la variation du temps estimé jusqu’au mélange limitant. Montrer quand une hausse du score laisse ce délai inchangé. Conserver les commandes du nœud sur un seul écran.
2. **Tester deux enregistrements à budget égal.** Le premier favorise fortement R, le second B. Essayer de reconstruire les mêmes machines, puis de jouer autour de la couleur héritée. Si les deux échos conduisent au même ordre d’achats et aux mêmes réglages, l’identité de l’écho a peu d’effet. Examiner alors les interactions avant de changer les prix.
3. **Récompenser le passage à l’étage suivant par une tâche en moins.** Identifier les rachats identiques après un écho. Tester la prise en charge d’une seule de ces routines par un palier ultérieur. Conserver les choix de configuration et la possibilité d’interrompre l’automatisation.
4. **Décider ensuite du sens de la victoire.** Si l’enregistrement conclut le chapitre, l’objectif principal doit prédire cet événement. Si la promesse centrale est de combiner deux productions, mesurer un objectif qui oblige à jouer avec l’écho. Le milliard peut rester une statistique. Le nouveau seuil dépendra du parcours retenu.

Je garderais les essais aléatoires comme référence. Une route naïve peut rester viable. En test humain, demander au joueur avant son achat ce qu’il espère accélérer, puis après l’achat ce qui a changé. Relever les retours pour une décision nouvelle, les retours pour entretien et la durée des périodes sans choix. Un écart de temps entre deux scripts ne permet pas de savoir si le joueur a eu le plaisir de comprendre.

**Critère de conception pour les prochains nœuds.** Avant d’ajouter une branche, pouvoir nommer une situation où elle change le meilleur achat ailleurs, une ancienne tâche qu’elle permet de déléguer, et un effet que le joueur peut reconnaître sans lire le code. Une branche peut ne remplir qu’une de ces fonctions. L’ensemble de l’étage doit raconter comment le joueur passe d’une manière de progresser à la suivante.

[repo]: https://github.com/Jacorb90/Prestige-Tree/tree/cec9198c8ce9a5c6d107179871cbe84fab92ae0d
[guide]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/help.js#L1-L93
[guide2]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/help.js#L9-L14
[guide3]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/help.js#L15-L20
[guide4]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/help.js#L21-L32
[guide5]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/help.js#L33-L38
[guide6]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/help.js#L39-L56
[guide7]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/help.js#L57-L93
[mod]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/mod.js#L1-L83
[reset]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/game.js#L184-L236
[gain]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/game.js#L12-L64
[spend]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/utils.js#L730-L795
[loop]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/game.js#L321-L381
[caps]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/sc.js#L18-L35
[capfn]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/sc.js#L374-L389
[filter]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/utils.js#L918-L935
[header]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/index.html#L175-L191
[notify]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/game.js#L67-L113
[tick]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/game.js#L392-L415
[p]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L1-L64
[pboost]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L65-L136
[p2]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L137-L185
[b]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L281-L308
[g]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L552-L579
[beff]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L308-L357
[geff]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L579-L665
[ach]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L9179-L9196
[bp]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L371-L412
[crossb]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L413-L431
[crossg]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L696-L712
[reversal]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L789-L800
[space]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L1574-L1667
[time]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L897-L1035
[desc]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2764-L2773
[gm]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L666-L683
[tm]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L1273-L1300
[sm]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2421-L2449
[qm]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L3078-L3126
[primal]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L842-L852
[energy]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L7550-L7679
[neurons]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L7758-L7815
[enhance]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L1302-L1354
[revert]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L1115-L1124
[em]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L1555-L1573
[build]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L1904-L2062
[super]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2451-L2613
[h]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2614-L2660
[q]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2917-L3011
[challenges]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2715-L2819
[hprice]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2678-L2699
[qprice]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L3130-L3141
[magic]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L4184-L4286
[lateh]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2820-L2916
[honour]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L5157-L5189
[nonary]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L2322-L2371
[ma]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L6681-L6736
[master]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L6810-L6915
[gears]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L7018-L7043
[machine]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L7300-L7464
[ach133]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L9532-L9537
[brain]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L7846-L7887
[ideas]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L7985-L8087
[robots]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L8186-L8448
[ai]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L8502-L8586
[net]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L8883-L8937
[civ]: https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js#L8938-L9034

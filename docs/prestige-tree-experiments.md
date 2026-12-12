# Mesurer les premières décisions

Annexe à [l’analyse de Prestige Tree](prestige-tree.md). Ces expériences utilisent les moteurs des deux jeux. Les commandes n’écrivent aucune sauvegarde. Les résultats représentent des politiques déterministes et des tirages reproductibles. Ils ne mesurent ni le plaisir ni la durée d’une partie humaine.

## Protocole A

### Prestige Tree Rewritten

À lancer depuis la racine d’une copie locale de [Prestige Tree à la révision cec9198](https://github.com/Jacorb90/Prestige-Tree/tree/cec9198c8ce9a5c6d107179871cbe84fab92ae0d). Le conteneur ne voit que le dossier `js`, en lecture seule et sans réseau. Le script charge les définitions du jeu, remplace les appels d’interface nécessaires, puis fait avancer la boucle par pas fixes de 50 ms. Les décisions sont instantanées. Les valeurs dérivées sont actualisées avant et après les actions. Aucun bonus hors ligne.

Le temps commence au premier prestige. L’achat de *Begin* est immédiat. À 10 s, on achète *Prestige Boost*. Tous les essais repartent de cet état. La ligne `afterN` est prise après N resets supplémentaires. Le cas N = 1 attend 40 points, les autres attendent 10 à chaque fois. Seul l’essai N = 9 teste ensuite les deux branches, en reprenant à chaque fois la même sauvegarde au passage de 200.

Les colonnes après le libellé donnent, dans l’ordre, les points, le stock de PP, les points/s, le gain du prochain prestige, le seuil B, le seuil G et les achats P. Les durées de reconstruction se calculent en soustrayant 81,65 s aux temps absolus. La précision au centième permet de contrôler le calcul par pas fixes. Elle ne prédit pas une performance au clavier.

```sh
docker --context rootless run --rm -i --read-only --network none --memory=512m --cpus=1 \
  -v "$PWD/js:/lab:ro" -w /lab node:24-alpine node - <<'JS'
const vm = require('node:vm')
const fs = require('node:fs')
Object.assign(global, {
  window: {}, document: {}, setInterval() {}, setTimeout() {},
  Vue: { set: (obj, key, val) => obj[key] = val }
})
global.Decimal = require('./technical/break_eternity.js')
for (const name of ['technical/layerSupport', 'tree', 'sc',
                    'help', 'layers', 'mod', 'technical/temp', 'game', 'utils']) {
  vm.runInThisContext(fs.readFileSync(name + '.js', 'utf8'), { filename: name + '.js' })
}

player=getStartPlayer()
fixSave()
updateLayers()
setupTemp()
updateTemp()
updateTemp()
updateTemp()
console.log('start',player.points.toNumber(),tmp.pointGen.toNumber(),tmp.p.resetGain.toNumber())
doReset('p')
buyUpg('p',11)
updateTemp()
console.log('begin',player.points.toNumber(),tmp.pointGen.toNumber(),tmp.p.resetGain.toNumber())
let ticksLab=0
function waitLab(pred,limit=300) {
 const stop=ticksLab+limit*20
 while(!pred()&&ticksLab<stop){updateTemp(); gameLoop(0.05); ticksLab++}
 updateTemp()
 if(!pred())throw Error("stuck")
}
function reportLab(title) {
 console.log(ticksLab/20,title,...[player.points,player.p.points,tmp.pointGen,tmp.p.resetGain,tmp.b.nextAt,tmp.g.nextAt].map(d=>Number(d.toNumber().toPrecision(5))),player.p.upgrades.join(','))
}
function resetLab(layer){
 updateTemp()
 if(!canReset(layer))throw Error("cannot reset")
 doReset(layer)
 updateTemp()
}
function buyLab(layer,id){
 buyUpg(layer,id)
 updateTemp()
 if(!hasUpgrade(layer,id))throw Error("cannot buy "+id)
}
waitLab(()=>player.points.gte(10))
resetLab('p')
buyLab('p',12)
reportLab('p12')
const baseLab = JSON.stringify(player)
function restoreLab(data){
 player=JSON.parse(data)
 fixSave()
 updateTemp();updateTemp();updateTemp()
}
function harvestLab(times,threshold=10) {
 for(let j=0;j<times;j++) {
  waitLab(()=>player.points.gte(threshold))
  resetLab('p')
  if(!hasUpgrade('p',13)&&player.p.points.gte(5))buyLab('p',13)
 }
}
for(const [n,target] of [[0,10],[1,40],[5,10],[9,10],[20,10],[30,10]]){
 restoreLab(baseLab)
 ticksLab=200
 harvestLab(n,target)
 reportLab('after'+n)
 waitLab(()=>player.points.gte(200))
 reportLab('200')
 if(n==9){
  const forkLab=JSON.stringify(player),ttLab=ticksLab
  for(const branchLab of ['b','g']){
   restoreLab(forkLab); ticksLab=ttLab
   resetLab(branchLab)
   reportLab(branchLab)
   resetLab('p')
   buyLab('p',11)
   waitLab(()=>player.points.gte(10))
   resetLab('p')
   buyLab('p',12)
   harvestLab(9)
   reportLab('rebuild')
   waitLab(()=>player.points.gte(200))
   reportLab('200')
   waitLab(()=>player.points.gte(1000))
   reportLab('1000')
  }
 }
}

for (const group of ['upgrades', 'buyables', 'milestones', 'challenges', 'achievements']) {
  const count = Object.values(layers).reduce((sum, layer) =>
    sum + Object.keys(layer[group] || {}).filter(id => /^\d+$/.test(id)).length, 0)
  console.log(group, count)
}
JS
```

### Inventaire

Le décompte final compte les clés numériques des groupes d’objets enregistrés dans le moteur. Il écarte ainsi les propriétés de grille et les fonctions. Le fichier [layers.js](https://github.com/Jacorb90/Prestige-Tree/blob/cec9198c8ce9a5c6d107179871cbe84fab92ae0d/js/layers.js) enregistre 31 couches, dont trois auxiliaires (`a`, `sc`, `ab`). La disposition de l’arbre et les écrans techniques sont exclus.

| Étage du guide | Couches | Améliorations | Achats spéciaux ou renouvelables | Paliers | Défis |
| --- | ---: | ---: | ---: | ---: | ---: |
| 1 | 1 | 16 | 0 | 0 | 0 |
| 2 | 2 | 27 | 0 | 5 | 0 |
| 3 | 5 | 44 | 12 | 13 | 0 |
| 4 | 4 | 32 | 10 | 10 | 8 |
| 5 | 5 | 11 | 9 | 23 | 1 |
| 6 | 6 | 25 | 16 | 22 | 0 |
| 7 | 5 | 17 | 5 | 12 | 0 |
| **Total** | **28** | **172** | **52** | **85** | **9** |

Les 80 succès sont séparés. Les commandes spécifiques, dont la sélection de Mastery et les affectations de population, ne sont pas incluses dans les achats. L’inventaire regroupe les ajouts tardifs avec leur étage visuel. Il ne faut donc pas en déduire qu’en ouvrant le cinquième étage on accède immédiatement à cinq branches.

## Protocole B

### Bits Collector avec stratégies fixes

Pour B et C, partir de la racine de Bits Collector à `cf436d3` avec le service `preview` démarré. Les 36 parcours couvrent les six ordres des primaires croisés avec les six ordres des mélanges. Après l’ouverture guidée et la première couleur, le script prend au plus une décision par seconde. Une ouverture a priorité sur un autre achat. Les mesures s’arrêtent à la première possibilité d’enregistrement ou après quatre heures simulées. Les médianes utilisent l’élément central supérieur comme [le simulateur](simulation.md).

Pour vérifier les durées des stratégies existantes, ces deux commandes suffisent. Elles continuent jusqu’au deuxième écho.

```sh
docker --context rootless compose exec preview bun scripts/balance.ts --basic --interval=1
docker --context rootless compose exec preview bun scripts/balance.ts --focus --interval=1
```

Pour isoler l’instant où le milliard est atteint et le temps après l’ouverture du dernier mélange, cette variante adapte une copie en mémoire de [balance.ts](../scripts/balance.ts). Le contrôle `freeze` reproduit `basic` jusqu’à cette dernière ouverture puis ne prend plus aucune action. La production continue. Si le simulateur évolue, vérifier les points d’insertion avant de comparer.

```sh
python3 - <<'PY' | docker --context rootless compose exec -T preview bun run -
from pathlib import Path
src = Path('scripts/balance.ts').read_text().split('if (import.meta.main)')[0]
src = src.replace('../src/', './src/')
def patch(before, after):
    global src
    assert src.count(before) == 1, before
    src = src.replace(before, after)
patch('const s = fresh()', 'const s = fresh(); let billion = 0')
patch('for (const id of route) {', '''
    if (!billion && s.lifetime.gte(1e9)) billion = s.time
    for (const id of route) {''')
start = src.index('if (previewEcho(s).ready && recordEcho(s))')
end = src.index('const active =', start)
src = src[:start] + '''
    if (previewEcho(s).ready) break
    if (freeze && opened.length === 6) continue
    ''' + src[end:]
patch('const first = s.firstEcho,', 'const first = previewEcho(s).ready ? s.time : 0,')
patch('order: marks(route),', 'order: marks(route), billion,')
print(src)
print("""
function stats(values) {
  const a = values.filter(Boolean).sort((a,b) => a-b)
  return [a.length, a[0], a[Math.floor(a.length / 2)], a.at(-1)]
}
let freeze = false
for (const policy of ['basic', 'focus', 'freeze']) {
  freeze = policy === 'freeze'
  const focus = policy === 'focus'
  const runs = orders(primary).flatMap(p =>
    orders(mixed).map(m => simulate(p, 1, false, focus, m, focus)))
  console.log(policy, 'echo', stats(runs.map(r => r.firstSeconds)),
    'billion', stats(runs.map(r => r.billion)),
    'billion first', runs.filter(r => r.billion && r.billion < r.firstSeconds).length,
    'tail', stats(runs.map(r => r.firstSeconds ? r.firstSeconds - r.opened[5] : 0)))
}
""")
PY
```

## Protocole C

### Bits Collector avec achats tirés au hasard

L’ouverture manuelle, les priorités d’ouverture et les règles de temps restent identiques. Pour chaque décision d’achat, on tire sans remise dans la liste des générateurs et améliorations des sept premiers nœuds jusqu’au premier achat accepté par le moteur. Cette méthode tire uniformément parmi les achats unitaires légaux. Aucun réglage, achat groupé ou interrupteur Auto. Les effets et découvertes automatiques du moteur restent actifs. Les mêmes cinq graines sont utilisées pour chaque parcours.

```sh
docker --context rootless compose exec -T preview bun run - <<'TS'
import { advance, awaken, buy, canOpen, collapse, fresh, previewEcho, unlock, upgrade } from './src/lib/game/engine'
import { machines, mixed, primary, upgrades } from './src/lib/game/content'
import { orders } from './scripts/balance'

const rows = []
for (const rgb of orders(primary)) for (const mix of orders(mixed)) {
  for (let seed = 1; seed <= 5; seed++) {
    let x = seed
    const random = () => (x = (Math.imul(x, 1664525) + 1013904223) >>> 0) / 2**32
    const s = fresh()
    const route = [...rgb, ...mix]
    awaken(s)
    for (const target of [8, 32]) {
      while (s.bits.lt(target)) advance(s, 1)
      if (!collapse(s) || !(target === 8 ? buy(s, 0, 0) : upgrade(s, 0, 0))) throw Error('Opening')
    }
    let billion = 0, last = 0, echo = 0
    const actions = [0, ...route].flatMap(id => [
      ...machines[id].map((_, k) => () => buy(s, id, k)),
      ...upgrades[id].map((_, k) => () => upgrade(s, id, k))
    ])
    while (s.time < 14400) {
      advance(s, 1)
      if (!billion && s.lifetime.gte(1e9)) billion = s.time
      if (previewEcho(s).ready) { echo = s.time; break }
      const next = route.find(id => !s.open[id])
      if (next !== undefined && canOpen(s, next)) {
        unlock(s, next)
        if (s.open[7]) last = s.time
        continue
      }
      if (!s.open[rgb[0]]) continue
      const pool = actions.slice()
      while (pool.length) {
        const [attempt] = pool.splice(Math.floor(random() * pool.length), 1)
        if (attempt()) break
      }
    }
    rows.push({ billion, echo, tail: echo ? echo - last : 0 })
  }
}
for (const key of ['billion', 'echo', 'tail']) {
  const values = rows.map(r => r[key]).filter(Boolean).sort((a,b) => a-b)
  console.log(key, values.length, values[0], values[Math.floor(values.length/2)], values.at(-1))
}
console.log('billion first', rows.filter(r => r.billion && r.billion < r.echo).length)
TS
```

### Résultats bruts de B et C

Les triplets représentent les temps minimum, médian et maximum en secondes depuis l’allumage, sauf la dernière colonne qui mesure une durée. Une absence de résultat à la limite du test ne compte pas comme un temps nul. Les délais de franchissement du milliard concernent seulement les essais qui l’atteignent avant l’arrêt de la mesure. La colonne de délai final est calculée séparément sur chaque parcours avant agrégation.

| Profil | Milliard observé | Temps du milliard | Écho disponible | Temps de l’écho | Après le dernier mélange |
| --- | ---: | ---: | ---: | ---: | ---: |
| basic | 36/36 | 657 / 979 / 1 551 | 36/36 | 740 / 1 057 / 1 630 | 181 / 186 / 191 |
| focus | 6/36 | 278 / 328 / 343 | 36/36 | 251 / 317 / 345 | 9 / 14 / 21 |
| freeze | 36/36 | 966 / 1 694 / 5 287 | 0/36 | — | — |
| Aléatoire | 180/180 | 669 / 986 / 1 577 | 180/180 | 759 / 1 063 / 1 654 | 185 / 203 / 213 |

Pour `focus`, les 30 parcours restants peuvent continuer à gagner des bits après l’écho. Le protocole ne suit pas ce qui se passerait si le joueur décidait de retarder son enregistrement.

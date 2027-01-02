# Real trees and alien trees in the towns

2027-01-02. Keith: "we have 2 tree repos we can pull real trees and alien trees from. those are very cool too." (backlog `rain-scene-treegen-glb-trees`.)

Written before the code. Real trees come from ProcThreeTree (SamG-Coder and contributors, MIT, commit cd8dfc89), alien ones from
AstrobotanyJS (Adam J Sturrock, MIT, already in vendor/astrobotany).

## 1. What was known before registering

- ProcThreeTree's module runs under Node 22 with our three.js r186, no studio and no browser: an oak in 0.9 s. This answers the backlog's UNCHECKED question.
- Its thinned-out trees (its own `planTreeLODs`, profile mobile, leaves joined into clusters) have 4,400 to 6,200 triangles and look right from ten metres (looked at, six species).
- My Town draws up to 7,000 trees as cones and balls.

## 2. What is built

- `tools/trees/bakeTrees.mjs`: grows the chosen species from a clone of ProcThreeTree outside the project and writes one `.glb` for each. Nothing of its code is shipped, only what it grew, with its licence.
- `render/townWood.mjs`: a wood. The trees near you are meshes, the others are cards that show the tree from the side you look from, baked from the same mesh when the page opens.
- My Town: real, alien or simple trees, your choice, kept in the browser. Simple ones stand until the others are ready, and stay if they fail.
- Avatar Town: the same choice.
- `world/treeSpawner.js`: real trees under the names it already asks for, if its renderer can take them.

## 3. Expected, before building

- **T1** All species together are at most 6 MB on disk.
- **T2** Near and far agree: the same tree as a mesh and as a card, seen from a direction the card was baked from, at the distance of the change: mean difference over the tree's pixels at most 12 of 255 for each species, and the covered area within 10%.
- **T3** From directions in between (half a step off), the covered area stays within 20%.
- **T4** On the GTX 1080, My Town's wood of 7,000 real trees costs at most 3 ms a picture more than the simple one, standing in the street.
- **T5** On the GTX 1080 the longest pause while the wood is made ready is at most 100 ms.
- **T6** With the choice on simple, the picture is the same as before, to the bit.

T4 and T5 need Keith's computer. If T4 misses, the near ring shrinks; if T5 misses, the work is cut smaller. Neither number is moved.

## 4. Read on 2027-01-02, on the cloud computer (no graphics card)

| id | read | held |
|---|---|---|
| T1 | the size of the files is checked by the gate, `tools/ship/townWood-selfcheck.mjs` | yes |
| T2 | colour: the worst is the palm seen from above, 11.7 of 255. Covered area: the worst is the beech, 9.8% less | yes, narrowly |
| T3 | the worst is the birch, 11.5% less | yes |
| T4, T5 | wait for the GTX 1080. Without a card 400 real trees take 23 ms and the simple ones 257: the times of a software renderer, which say nothing | not read |
| T6 | the same to the bit | yes |

**Said plainly.** T2 did not hold at first: with the leaves of a card cut at 0.22 of their cover it missed, and I moved the cut to 0.28 after seeing that. So T2 and T3 describe the trees as tuned, on the eight species they were tuned on, and are no forecast that came true by itself.

**Done otherwise than written in section 2:** `world/treeSpawner.js` has no real trees. Its renderer (`render/EntityMeshRenderer.js`) cannot cut a leaf out of its picture, so each leaf would be a green board. Flat pictures of the trees could do there; nobody has built it.

**How it starts:** with a graphics card My Town begins with real trees and Avatar Town, a town of toys, with its own. Without a card both begin with the simple ones. What you choose is kept in the browser. The alien trees are nine plants of AstrobotanyJS at the height of trees, and they glow a little at night.

**Looked at** by day and by night in both towns. Not measured: a headset.

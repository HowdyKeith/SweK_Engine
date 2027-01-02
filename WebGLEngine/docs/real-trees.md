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

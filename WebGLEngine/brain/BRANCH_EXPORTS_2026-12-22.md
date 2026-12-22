# The exports no gate names (2026-12-22)

Keith, 2026-12-22: "we do want to do all 4 suggested rounds". This is the fourth, the backlog item `name-branch-exports`: definitionGates' three ceilings were raised at nearly every ship since v4934 and stand at 561 (functions), 1,721 (every shape) and 1,402 (no gate that imports the module names it).
The item asks for each to be named by a row that exercises it, or, where it only passes another module's definition on, pointed at the original.

## 1. REGISTERED (before any file is changed)

**What the 1,721 are, counted first** (the gate's own census, then a search of every tracked code file outside vendor/):

| | count |
|---|---|
| nothing outside the module reads the name | 809 |
| a pass-through (`export const kwOf = H57.kwOf`) that another file reads | about 221 |
| a definition of its own that another file reads | about 680 |
| in files this session may not edit | 21, over 10 files |

"Nothing reads it" means: no tracked .js, .mjs, .cjs or .html file that mentions the module's name also contains the export's name. No file on the list is being edited on another branch with work not yet on main (seven branches looked at today).

**Step 1: take back the export.** A name nothing outside its module reads loses the word `export`; the code stays as it is and runs in the same order. Left alone: files on the do-not-edit list; a module whose exports are listed by a gate (`Object.keys(module)`) or passed on by `export *`; a name that would then be used
nowhere at all (listed, and handled by hand).
**Said plainly: this makes nothing better tested.** It takes out of the public surface what nobody uses, so that the count holds only what another file can be hurt by.

**Step 2: a pass-through is counted once, where it is defined.** The census learns one rule: `export const NAME = X.NAME`, where X is an imported module of this tree that exports NAME, is not a second definition. It is left out of the count; the original keeps its own entry, named or not.
A different name on the two sides, or a module that does not export it, is still a definition. The rule gets its own fixtures and is sabotaged.

**Step 3: rows for what other files depend on most.** Every remaining export that no importing gate names and that five or more other files read (55 by the first count) gets a row in its module's own gate that drives it, and each row is broken once to see it go red. What cannot be driven honestly is listed with the reason, not mentioned in a comment to satisfy the count.

**The ceilings** go down to what is then measured, step by step. The rest stays as debt, listed by name in this file's result.

**Checks.** Before and after step 1, every gate that imports a changed module directly is run, and the two results are compared: exit code and every PASS or FAIL line, less numbers that vary by themselves. `importHealth` and `exportResolve` check that every import in the tree still finds its name.

**Predictions.**

| | Prediction | Confidence |
|---|---|---|
| E1 | step 1 changes no gate's rows | 80 |
| E2 | at least one name was read in a way the search missed (an import check or a gate says so) | 45 |
| E3 | every shape: 900 to 960 after step 1 | 70 |
| E4 | every shape: 730 or less after step 2 | 65 |
| E5 | functions: below 412, the ceiling before v4934, after step 1 | 75 |
| E6 | no importing gate names it: below 669, the ceiling before v4934, after step 2 | 80 |
| E7 | a row of step 3 finds a definition that is wrong | 10 |

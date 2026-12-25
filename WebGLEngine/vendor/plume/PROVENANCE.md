# vendor/plume -- a small copy of a measured odour plume

`plume-10cms-6x6.bin`: a small copy, made here, of the odour plume in which Alvarez-Salvado et al. 2018 (eLife 7:e37815, doi 10.7554/eLife.37815) ran their model of a walking fly. It is acetone in a
wind tunnel at 10 cm/s, seen from above by laser light (PLIF): 4 minutes at 15 frames a second, 0.74 mm a pixel, 30 cm downwind of the source and 8 cm to either side.

Upstream: the authors' Dryad deposit, https://doi.org/10.5061/dryad.g27mq71 (a data release, not a repository), its file `10302017_10cms_bounded_2.h5`: 2,525,646,200 bytes, sha256
a45d85c0f43f1d7f4a75e27b873b2d3b0438044b6f31d68724e94009db19cea7. Its README names the session (October 30, 2017, by Erin Connor) and gives the flow, the pixels and the frames.

Licence: CC0, as the deposit's page names it. The waiver's text was not re-read from that page: Dryad refuses automated downloads. CC0 asks nothing; the citation is carried anyway.

Not the deposit's file: 2.5 GB is too large to commit or to load on a page, so this is a copy with less in it, made by `node tools/flyPlumeCopy.mjs --plume <dir> --out <file>` (brain/FLY_DAY_DEMO_WIP.md
20.2; the format is brain/flyPlumeCopy.mjs's), from `tools/plumeToRaw.py`'s reading of the file:
- its cells are the means of 6 x 6 pixels (4.44 mm), in every one of the 3600 frames: 36 columns by 68 rows. The last row of cells averages the 4 pixel rows it has (406 = 67 x 6 + 4);
- its values are 8 bits on a square-root scale: q = round(255 sqrt(v)), v held to 0 .. 1, read back as (q/255)^2. Means below 0 are read as 0, and the few above 1 as 1;
- its bytes are each frame's levels less the frame before's, mod 256 (the first frame as it is), frame after frame, each frame column by column, rows running fastest; then gzip.

To read it: gunzip it (8,812,800 bytes = 3600 x 36 x 68), then add up the frames, mod 256.

EVIDENCE: the sha256s below are of the file, and of its 8,812,800 levels with the frames added up. The tool made the copy twice and found the same bytes. NOT ESTABLISHED here: that the deposit's file is
still the one Keith downloaded from Dryad and shared here on 2026-12-23, or that the copy keeps anything of the plume but what stage 11b tests: how often a model fly finds the source in it.

sha256 of plume-10cms-6x6.bin (3,526,098 bytes): 77e97987b956960dfe4001a14e42f726630440a57ad5d30bac0f1baff4a21812
sha256 of its levels (8,812,800 bytes): 3e590f234f3350bb4816b7148ab1c3056671df75cc9251d156d5b645cc5bc026

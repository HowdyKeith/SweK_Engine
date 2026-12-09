# GPU_Assets/xmas -- the Christmas models for Santa's Sleigh (sleigh.html)

`sleigh.html` draws its own sleigh, reindeer and presents out of boxes. If you want real Christmas models instead, download this free pack:

**[Stylized Christmas Pack](https://sketchfab.com/3d-models/stylized-christmas-pack-ea57b1cc9a1644229d2b1aef1901ca3a)** by **WillowBoxArt**, licensed
**[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)** (free, commercial use allowed, the author must be credited -- the page shows the credit line while the models are in use).

## Steps

1. Open the link above and sign in to Sketchfab (a free account is enough).
2. Press **Download 3D Model** and choose the **glb** download (about 15 MB). The source zip (FBX) is not needed.
3. Put the file in this folder, `WebGLEngine/GPU_Assets/xmas/`. Keep the name Sketchfab gives it (`stylized_christmas_pack.glb`) or rename it `christmas-pack.glb`; the page looks for either.
4. Open `sleigh.html`. The line under the toolbar says `models: Stylized Christmas Pack by WillowBoxArt, CC BY 4.0 · found sleigh, reindeer, santa, snowman, tree, sack, gift x5`.

That is all: nothing to install or convert. Without the file the page says where to get it and keeps its drawn models.

- **From somewhere else:** the toolbar's **models** box picks a `.glb` from anywhere on your computer for this visit (not remembered).
- **Facing the wrong way?** The **flip models** button turns the sleigh, Santa and reindeer round (remembered in this browser).
- **What is used:** the sleigh, Santa (in the sleigh), the reindeer (four of them), the gift sack (it shrinks as presents go), the five gift boxes (the presents that drop), and the tree and
  snowman as scenery round the village. The elf, gingerbread man, train, track, gift bags and decorations are not used. `render/xmasPack.mjs` says how each part is found by its node name.
- **Nothing here is committed.** Files in this folder are ignored by git (the root `.gitignore`) so the download can not reach the repository or a release zip by accident.

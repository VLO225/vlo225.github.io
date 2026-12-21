# Golden Dome Earth upgrade (visual only)

The Golden Dome page has no unminified source in this repo, so the new Earth is applied as a patch to the
built `interactives/golden-dome/index.html`:

    git show 2d64459:interactives/golden-dome/index.html > original.html
    node tools/golden-dome-earth/patch.mjs original.html <earth-upgrade dir> out.html

The live page already has the patch applied, so always start from the original page above (commit 2d64459).

`<earth-upgrade dir>` must contain `tex/day.jpg`, `tex/night.jpg` and `tex/bump.jpg`. It is not committed.
The patch swaps the embedded Earth textures and replaces the Earth, clouds, atmosphere, Sun and satellite
model. It does not touch the simulation, maths, scenarios, controls or text.

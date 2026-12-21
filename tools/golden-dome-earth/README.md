# Golden Dome Earth upgrade (visual only)

The Golden Dome page has no unminified source in this repo, so the new Earth is applied as a patch to the
built `interactives/golden-dome/index.html`:

    node tools/golden-dome-earth/patch.mjs interactives/golden-dome/index.html <earth-upgrade dir> out.html

`<earth-upgrade dir>` must contain `tex/day.jpg`, `tex/night.jpg` and `tex/bump.jpg`. It is not committed.
The patch swaps the embedded Earth textures and replaces the Earth, clouds, atmosphere, Sun and satellite
model. It does not touch the simulation, maths, scenarios, controls or text.

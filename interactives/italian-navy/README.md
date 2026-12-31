# The Italian Navy in 3D

Open `index.html` through a web server or from your site (`interactives/italian-navy/`). The page reads the files next to it, so keep the folders together. An older one-file copy, `italian-navy.html`, does not have the weapons.

## Folders
- `ships/` 33 ships and submarines, Vespucci under sail, and two French ships for the comparison
- `air/` 6 aircraft, `lod/` light ships for the fleet view
- `fleet/` side views, `top/` views from above, `sky/` four skies
- `weapons.js` guns, missiles, torpedoes, the F-35B strike, the group defence and the reach map. Plain source, no build step. It loads after `app.js`. The facts for each ship are in `KIT`, `AA` and `REACH` at the top
- `ops.js` ships at work: refuelling at sea, loads under a helicopter, submarine rescue, mine clearance and boarding. Plain source, no build step. It loads after `weapons.js` and needs it. Which ship can do what is in `RIG`, `SUBRESCUE`, `MINES` and `BOARD` at the top

## Models
Compressed .glb (meshopt, WebP pictures). Metres. Stern at X = 0, bow towards +X, waterline at Y = 0. Moving parts keep their own pivots.

## Credits
Models: @VLO225. Measured from photos and drawings; the sources are listed on each ship's panel.
Map: Natural Earth. Skies: Poly Haven (CC0). Code: three.js (MIT).
Not affiliated with the Italian Navy or any builder.

## Estimated
Each ship's panel lists what is estimated. Underwater shapes are estimates. Future ships follow published pictures and can still change. Many of the future years and home ports are estimates and are marked so.

Weapons: every shot is staged at shorter distances than real, and which shot hits is our choice. The About box lists what is ours.

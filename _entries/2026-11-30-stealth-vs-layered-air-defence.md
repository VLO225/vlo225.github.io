---
title: Stealth vs a Layered Air Defence
type: interactive
date: 2026-11-30 00:02:00
embed: /interactives/stealth-vs-air-defence/
embed_size: 5.7 MB
image: /media/interactives/stealth-vs-air-defence-v2.jpg
tags:
  - stealth
  - air-defense
  - f-35
  - s-400
pinned: true
sources:
  - "Scenario after a widely shared 2011 industry briefing slide; network, ranges, losses and package sizes are notional"
  - "Weapons modelled from public photos and the 40N6E maker's sheet"
  - "3D models: [F-35A](https://skfb.ly/oyrLA) by shangus930, [F-15](https://skfb.ly/YTz6) by manilov.ap, [EA-18G](https://skfb.ly/p97J9) by Rhine_Lab_Muelsyse, [E-3](https://skfb.ly/puFLq) by Spark_Customs, [Su-27](https://skfb.ly/p7FAt) by andertan, all [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/); KC-135R, S-400 TEL and Tor-M2 built by @VLO225"
  - "Terrain: Copernicus DEM GLO-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA"
  - "[Physics And Progress Of Low-Frequency Counterstealth Technology](https://aviationweek.com/air-combat-safety/physics-and-progress-low-frequency-counterstealth-technology), Aviation Week, August 2016, background on VHF radars and stealth"
checked: 2026-12-23
---
Same target, same air defence, two ways in. A 4th-generation strike package and a 5th-generation package fly against a notional layered air defence network of long-range SAMs, short-range SAMs and airborne interceptors.

**4th-gen package:** succeeds, but needs a large support force (escorts, jammers, SEAD, decoys, tankers and AWACS) and the SAM belt has to be rolled back first.
**5th-gen package:** the SAM domes shrink to the range at which the radars could track a jet with ~1,000× lower radar cross-section (notional 0.005 m² vs 5 m²), about 18% of the full range, because radar range scales with the fourth root of RCS. The dashed ring is still the missile's reach.

**New in this version:**
- **Real terrain:** Copernicus 30 m elevation of Patagonia (fjord coast, Andes and steppe), used only as a generic backdrop. The network and target aren't tied to any country.
- **SAM search radar screen** (bottom right): what a long-range search radar shows, with firm tracks, jamming strobes on the jammer's bearing, and decoys that look like real jets.
- **VHF early-warning radar:** low-frequency radars can pick up low-RCS jets further out, but their tracks are too coarse to guide a missile, so they cue the other radars instead. Amber blobs show that uncertainty.
- **Terrain masking:** low-flying JASSMs drop below the radars' line of sight behind hills. Red lines mean a radar can see the missile; grey dashed lines mean terrain is in the way.
- **Own models:** the KC-135R, S-400 launcher and Tor-M2 are now @VLO225's own, with working launcher, radar and refuelling-boom animations.
- **Cinematic mode**, double-click to zoom on a spot, and you can follow missiles as well as aircraft.

Switch packages with **4** and **5**, click an aircraft or missile to follow it, jump between camera views (top-down, SAM belt, target, tankers, cinematic), and toggle radar tracks, weapon ranges, jamming, the radar screen, the VHF radar and terrain masking. Space pauses, **H** hides the interface.

*The VHF radar's limits are modelled only as coarse, cue-only tracks. Not to scale: aircraft are drawn ~250× real size, weapons ~400×, and altitude is exaggerated ×4.*

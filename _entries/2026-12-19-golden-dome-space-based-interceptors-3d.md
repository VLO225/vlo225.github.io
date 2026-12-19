---
title: "Golden Dome in 3D: Why Space-Based Interceptors Take Thousands of Satellites"
type: interactive
date: 2026-12-19
embed: /interactives/golden-dome/
embed_size: 3.2 MB
image: /media/interactives/golden-dome.jpg
location:
  lat: 39.03
  lon: 125.75
  name: "Launch area near Pyongyang (generic)"
checked: 2026-12-19
tags:
  - missile-defense
  - ballistic-missiles
  - gmd
  - thaad
  - sm-6
  - patriot
pinned: true
sources:
  - "[APS (2003) Boost-Phase Intercept study, via Physics Today](https://physicstoday.aip.org/features/boost-phase-defense-against-intercontinental-ballistic-missiles): burn times, 45/65 s firing times, ~1,600 SBIs, 10 g, 4 km/s"
  - "[APS (2025): Strategic Ballistic Missile Defense: Challenges to Defending the United States](https://www.aps.org/publications/reports/strategic-ballistic-missile-defense): Hwasong-15, -17 and -18 burn times"
  - "[CBO (May 2026): Potential Costs of a National Missile Defense System](https://www.cbo.gov/publication/62379) and [CBO testimony (Sep 2026)](https://www.cbo.gov/publication/62818): 7,800 SBIs, 10 ICBMs, 2 shots each, 5-year life"
  - "[FPRI (Sep 2026): Nothing New Under the Golden Dome](https://www.fpri.org/article/2026/09/nothing-new-under-the-golden-dome-space-based-interceptors-in-the-trump-administration/), Stein, Lewis and Lair: 100 s fast-burn case, more than 5,000 SBIs"
  - "[Space Systems Command: SBI program awards (Apr 2026)](https://www.ssc.spaceforce.mil/Newsroom/Article/4470337/space-forces-space-based-interceptor-program-to-counter-growing-speed-and-maneu)"
  - "[Breaking Defense: on-orbit SBI tests next year, Meink (Dec 2026)](https://breakingdefense.com/2026/12/space-force-will-test-space-based-interceptors-on-orbit-next-year-meink)"
  - "[Orbital Wire: stopgap through 19 March with no new Golden Dome funds (Dec 2026)](https://orbital-wire.com/space-policy-history/space-force-budget-orlando-conference/)"
  - "[CSIS Aerospace Security: Space-Based Missile Defense: How Much is Enough?](https://aerospace.csis.org/data/space-based-missile-defense-interceptors), Thomas G. Roberts"
  - "[AEI Space-Based Interceptor Calculator](https://toddsharrison.github.io/SBI), Todd Harrison"
  - "Earth imagery: Solar System Scope textures (CC BY 4.0) via three.js examples; borders: Natural Earth; close-up ground: contains modified Copernicus Sentinel-2 data (2024–2025, ESA), via Element 84 Earth Search"
  - "Full source list and method inside the interactive (Sources panel)"
---
Golden Dome's most expensive layer is a swarm of **space-based interceptors (SBIs)** meant to hit an ICBM while its motor is still burning. This 3D explainer shows why that takes thousands of satellites. A North Korean ICBM launches near Pyongyang. Satellites circle the Earth every ~92 minutes, so at the moment of launch almost all of them are on the wrong side of the planet. Only the few inside a small "gold bubble" can reach the missile before burnout.

**What you can change**
- **The missile:** Hwasong-18 (solid, ~170 s burn), Hwasong-15 (289 s), Hwasong-17 (~400 s), or FPRI's notional 100 s fast-burn ICBM.
- **The constellation:** from 100 to 20,000 satellites, with presets for APS (1,600), FPRI (5,000) and CBO (7,800).
- **The interceptor:** burnout speed of 4, 6 or 8 km/s, decision time after detection, shots per missile, and salvos of up to 10 missiles.
- **The layers:** boost-phase SBIs, ground-based midcourse interceptors from Fort Greely and Vandenberg, and a notional terminal sector.

The maths panel shows the time budget, the interceptor's reach and how many satellites are needed to have enough in range 95% of the time. **Compare** puts two set-ups side by side, **Simple mode** tells the story step by step, and **Link** saves your exact settings.

**Checked against sources.** The CBO figures (7,800 satellites in near-polar low orbit, sized for 10 ICBMs fired nearly together with two shots each, and a five-year life) match its May 2026 report and September testimony. The Space Force announced 20 SBI agreements with 12 companies, worth up to $3.2 billion, in April 2026. On 9 December the Air Force secretary said on-orbit tests are targeted for 2027 "as long as it's funded". Congress's stopgap runs to 19 March 2027 and includes no new money for Golden Dome. Spending continues from the roughly $25 billion provided in 2025's reconciliation bill. The constellation model is simplified: satellites do not move during the interceptor's flight, nothing fails, and each satellite carries one interceptor. It reproduces the APS 2003 estimate (~1,600 satellites for one solid-fuel ICBM) within about 10%. Midcourse and terminal intercepts are illustrative and always shown succeeding; how well they work against decoys is disputed.

**Earlier work, credited.** Thomas G. Roberts' CSIS interactive *Space-Based Missile Defense: How Much is Enough?* and Todd Harrison's AEI Space-Based Interceptor Calculator both let readers size an SBI constellation. FPRI's September 2026 report built a similar model. This interactive is my own 3D model, calibrated to the APS 2003 study.

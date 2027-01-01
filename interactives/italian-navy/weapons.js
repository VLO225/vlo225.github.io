/* Guns, missiles, torpedoes, the F-35B strike, group defence and the reach map for "The Italian Navy in 3D". @VLO225
   Works on top of app.js through window.fr. Everything here is staged for the eye:
   distances are shorter than in real use, and which shot hits is our choice. */
(() => {
  const W = (window.FRW = { on: 0, stop() {}, free() {}, cam: () => false, step() {}, rate: () => 1, panel: () => null, group: () => null, map() {} });

  // ---------------------------------------------------------------- facts
  // k: key, rpm: rounds a minute, v: muzzle speed m/s, kill: rounds needed here
  const GUN = {
    127: { n: "127 mm gun", s: "127 mm", rpm: 32, cap: "About 30 rounds a minute.", v: 870, kill: 3, open: 1700, big: 1.45, fuse: 12, rec: 0.55, slew: 0.75, w: 0.21 },
    76: { n: "76 mm gun", s: "76 mm", rpm: 120, v: 915, kill: 5, open: 1700, big: 1, fuse: 9, rec: 0.42, slew: 1.05, w: 0.16 },
    30: { n: "30 mm gun", s: "30 mm", rpm: 200, cap: "Short bursts, worked from inside the ship.", v: 1050, kill: 8, open: 1200, big: 0.32, fuse: 4.5, rec: 0.12, slew: 1.4, w: 0.08 },
    25: { n: "25 mm gun", s: "25 mm", rpm: 600, cap: "About 600 rounds a minute.", v: 1100, kill: 22, open: 950, big: 0.24, fuse: 0, rec: 0.08, slew: 1.5, w: 0.07 },
    20: { n: "20 mm gun", s: "20 mm", rpm: 760, cap: "About 800 rounds a minute.", v: 1050, kill: 26, open: 850, big: 0.2, fuse: 0, rec: 0.07, slew: 1.5, w: 0.06 },
    12.7: { n: "12.7 mm machine gun", s: "12.7 mm", rpm: 540, cap: "About 500 rounds a minute.", v: 890, kill: 22, open: 650, big: 0.13, fuse: 0, rec: 0, slew: 1.8, w: 0.045 },
  };
  // whole: the model has one part that turns as a whole, without a separate barrel. bare: the turning part has no _Turret in its name
  const m = (k, node, whole = k === 12.7) => ({ k, t: node + (whole ? "" : "_Turret"), b: whole ? null : node + "_Barrel", n: GUN[k].n });
  const bare = (k, node) => ({ k, t: node, b: node + "_Barrel", n: GUN[k].n });
  const both = (k, a, w) => [m(k, a + "_Port", w), m(k, a + "_Stbd", w)];
  const MGS = both(12.7, "MG");
  const L_76 = ["76 mm gun", "120 rounds a minute. It fires normal shells and DART, a guided shell that steers into aircraft and missiles up to 8 km away."];
  const L_127 = ["127 mm gun with Vulcano", "The Vulcano shell has fins and satellite guidance. It reaches more than 80 km, about four times as far as a normal shell."];
  const L_25 = ["25 mm guns", "For drones and small boats, out to about 2 km."];
  const L_30 = ["30 mm guns", "The new Lionfish turret. Its shells burst beside a drone."];
  const L_MG = ["12.7 mm machine guns", "For small boats that get close."];
  const L_A15 = ["Aster 15", "Reaches about 30 km."];
  const L_A30 = ["Aster 30", "The same dart on a bigger booster. Reaches about 100 to 120 km."];
  const L_TES = ["Teseo Mk2/A", "Anti-ship missile, known abroad as Otomat. It skims the waves and reaches more than 180 km."];
  const L_TESE = ["Teseo Mk2/E", "The new version reaches more than 350 km and can also hit land. It passed a long test flight in September 2026. Deliveries start in 2028."];
  const L_MIL = ["Milas", "A Teseo with a light torpedo as its nose. It drops the torpedo beside a submarine more than 35 km away."];
  const L_DEC = ["Decoys", "Rockets that burst into clouds of foil and hot flares, so that a missile picks the wrong target."];
  const L_MU = ["MU90 torpedo", "For submarines. Runs at up to 50 knots for about 12 km. The helicopter can drop the same one."];
  const L_BSA = ["Black Shark Advanced", "6.3 m long and electric. Up to 50 knots, for about 50 km. It goes off under the keel and breaks the ship’s back."];
  const L_JET = ["F-35B", "The Navy’s bomb list goes from 250 to 1,000 pounds. The strike here uses the largest."];
  const S = {
    dart: ["Leonardo, DART", "https://www.leonardo.com/en/press-release-detail/-/detail/dart-1"],
    dart2: ["European Security & Defence, 76 mm Strales", "https://euro-sd.com/2020/03/allgemein/16545/inner-layer-defence-systems-new-developments-against-anti-ship-cruise-missiles-and-asymmetric-threats/attachment/raytheon-company-searam/"],
    vul: ["Naval News, Vulcano 127 mm", "https://www.navalnews.com/naval-news/2022/11/127mm-vulcano-ammunition-passes-acceptance-tests-in-germany/"],
    tes: ["The Defense Post, Teseo Mk2/E", "https://thedefensepost.com/2026/09/18/italys-teseo-mk2-e/"],
    ast: ["The Defense Post, Aster", "https://thedefensepost.com/2025/04/14/horizon-mid-life-upgrade/amp/"],
    bmd: ["Naval News, November 2026", "https://www.navalnews.com/naval-news/2026/11/italian-navy-bmd-ppa-bande-nere/"],
    mlu: ["Naval News, Horizon upgrade", "https://www.navalnews.com/naval-news/2023/08/occar-naviris-and-eurosam-sign-mlu-contract-french-italian-horizon-class-aaw-frigates/"],
    ddx: ["Naval News, DDX combat system", "https://www.navalnews.com/features/2026/11/italy-next-generation-ddg-ddx-combat-system-details/"],
    fremm: ["Army Recognition, Emilio Bianchi", "https://armyrecognition.com/news/navy-news/2025/italian-navy-strengthens-anti-submarine-forces-with-delivery-of-tenth-fremm-class-frigate-emilio-bianchi"],
    evo: ["EDR Magazine, FREMM EVO", "https://www.edrmagazine.eu/euronaval-2024-osn-unveils-fremm-evo-latest-developments"],
    mil: ["Military Periscope, Milas", "https://www.militaryperiscope.com/weapons/missilesrocketsbombs/anti-submarine/milas-anti-submarine-weapon-system/"],
    mu90: ["Naval Group, MU90", "https://naval-group.com/en/produits/mu9o"],
    cav: ["Italian Navy, Cavour", "https://www.marina.difesa.it/EN/thefleet/home/Pagine/cavour.aspx"],
    tri: ["Naval News, Trieste", "https://www.navalnews.com/naval-news/2024/12/italys-new-trieste-lhd-technical-overview/"],
    jet: ["The War Zone, weapons for the Navy’s F-35B", "https://www.twz.com/air/italys-carrier-capable-f-35b-stealth-fighters-to-get-new-advanced-weapons"],
    ppx: ["EDR Magazine, new patrol ships", "https://www.edrmagazine.eu/italys-new-generation-opvs-by-orizzonte-sistemi-navali"],
    com: ["Naval Technology, Comandanti class", "https://www.naval-technology.com/projects/commandante/"],
    sir: ["Fincantieri, Sirio class", "https://www.fincantieri.com/en/products-and-services/naval-vessels/pattugliatori-daltura/sirio-class"],
    cas: ["Seaforces, Cassiopea class", "https://seaforces.org/marint/Italian-Navy/Patrol-Vessel/Cassiopea-class.htm"],
    bsa: ["Leonardo, Black Shark Advanced", "https://www.leonardo.com/en/press-release-detail/-/detail/leonardo-to-supply-the-next-generation-black-shark-advanced-torpedo-to-the-italian-navy"],
    bsw: ["Wikipedia, Black Shark", "https://en.wikipedia.org/wiki/Black_Shark_torpedo"],
    ppa: ["Janes, PPA upgrade", "https://www.janes.com/defence-intelligence-insights/defence-news/sea/italy-to-upgrade-all-ppa-vessels-to-full-combat-configuration"],
    mdcn: ["Seaforces, MdCN", "https://www.seaforces.org/wpnsys/SURFACE/MBDA-MDCN.htm"],
    exo: ["French Ministry of Armed Forces, Exocet", "https://www.defense.gouv.fr/sites/default/files/ministere-armees/EXOCET%20MM40%20Block%203c.pdf"],
  };
  const T12 = [["Teseo_1"], ["Teseo_2"]];
  const FREMM = { asm: "Teseo", box: T12, dart: 1, small: both(25, "Gun_25mm"), vls: { "Aster 30": /^VLS_Aster_Lid_0[1-8]/, "Aster 15": /^VLS_Aster_Lid_(09|1\d)/ }, dec: 1, mu: [62, 5.1, 9.4], hel: 1 };
  const REAL_BMD = "On 20 November 2026 the Navy announced that this ship had hit a ballistic target with two Aster 30, a first for Italy.";
  const KIT = {
    cavour: {
      main: [m(76, "Gun_76mm_Fwd"), m(76, "Gun_76mm_Aft")], small: [m(25, "Gun_25mm_Port"), m(25, "Gun_25mm_Stbd"), m(25, "Gun_25mm_Stern")], dart: 1, vls: { "Aster 15": /^VLS_(Fwd|Aft)_Lid/ }, dec: 1, jet: 1, hel: 1, t: "Weapons and aircraft",
      rows: [["Aster 15", "32 missiles for the last ring of defence. Reach about 30 km."], L_76, L_25, L_DEC, L_JET], src: [S.cav, S.dart, S.dart2, S.jet],
    },
    trieste: {
      main: [m(76, "Gun_76mm_Port"), m(76, "Gun_76mm_Stbd"), m(76, "Gun_76mm_Aft")], small: [m(25, "Gun_25mm_Port"), m(25, "Gun_25mm_Stbd"), m(25, "Gun_25mm_Bow")], dart: 1, dec: 1, jet: 1, hel: 1, t: "Weapons and aircraft",
      rows: [L_76, L_25, L_DEC, L_JET], src: [S.tri, S.dart, S.dart2, S.jet],
    },
    san_giusto: { main: [m(76, "Gun_76mm")], t: "Gun", rows: [["76 mm gun", "For aircraft and ships, out to about 16 km."]], src: [S.dart2] },
    lxd: { small: [...both(30, "Gun_30mm_1"), ...both(30, "Gun_30mm_2")], dec: 1, t: "Guns", rows: [["30 mm guns", "Four in the published design. The final fit can still change."], L_DEC], src: [] },
    ddx: {
      main: [m(76, "Gun_76mm_Stbd"), m(76, "Gun_76mm_Port"), m(76, "Gun_76mm_Aft")], small: [...both(30, "Gun_30mm_Mid"), ...both(30, "Gun_30mm_Aft"), m(30, "Gun_30mm_Bow")], mg: MGS, dart: 1,
      vls: { "Aster 30": /^VLS_Fwd_Lid/, "Aster 15": /^VLS_Mid_Lid/ }, asm: "Teseo", box: [["Teseo_2", "Teseo_4"], ["Teseo_1", "Teseo_3"]], dec: 1, mu: [70, 5.9, 12.4], hel: 1, abm: 1, abmT: "This is planned for the DDX. An Italian ship first did it in November 2026.",
      rows: [["Aster 30 and Aster 15", "80 cells. The newest Aster 30 should reach more than 150 km and stop ballistic missiles. Which missile sits where is our choice."], L_76, L_30, ["Teseo Mk2/E", "16 missiles in four launchers. " + L_TESE[1]], L_MU, L_DEC], src: [S.ddx, S.tes, S.dart, S.dart2, S.mu90],
    },
    doria: {
      main: [m(76, "Gun_76mm_Stbd"), m(76, "Gun_76mm_Port"), m(76, "Gun_76mm_Aft")], mg: MGS, dart: 1, vls: { "Aster 30": /^VLS_Lid_(0\d|1\d|2\d|3[0-2])$/, "Aster 15": /^VLS_Lid_(3[3-9]|4\d)$/ }, asm: "Teseo", box: T12, dec: 1, mu: [76.82, 6.07, 9.9, 1.2, 0.8], hel: 1,
      abm: 1, abmT: "Andrea Doria cannot do this yet. Her refit until the end of 2027 adds it.",
      rows: [["Aster 30", "Up to 48 cells are shared with Aster 15. Reaches about 100 to 120 km."], L_A15, L_76, L_TES, L_MU, L_DEC, L_MG], src: [S.ast, S.mlu, S.dart, S.dart2, S.tes, S.mu90],
    },
    fremm_gp: { ...FREMM, main: [m(127, "Gun_127mm")], aa: [m(76, "Gun_76mm_Aft")], vul: 1, rows: [["Aster 30 and Aster 15", "16 cells. They reach about 100 to 120 km and 30 km."], L_127, L_76, L_TES, L_MU, L_25, L_DEC], src: [S.fremm, S.vul, S.dart, S.dart2, S.tes, S.mu90] },
    fremm_asw: { ...FREMM, main: [m(76, "Gun_76mm_Fwd"), m(76, "Gun_76mm_Aft")], milas: 1, rows: [["Aster 30 and Aster 15", "16 cells. They reach about 100 to 120 km and 30 km."], L_MIL, L_MU, L_76, L_TES, L_25, L_DEC], src: [S.fremm, S.mil, S.dart, S.dart2, S.tes, S.mu90] },
    bersagliere: {
      ...FREMM, main: [m(76, "Gun_76mm_Fwd"), m(76, "Gun_76mm_Aft")], small: both(30, "Gun_30mm"), box: [["Teseo_3", "Teseo_4"], ["Teseo_1", "Teseo_2"]], vls: { "Aster 30": /^VLS_Lid_/ }, mu: [62, 5.7, 9.6], abm: 1, abmT: "This is planned for the FREMM EVO. An Italian ship first did it in November 2026.",
      rows: [["Aster 30 Block 1NT", "16 cells. The newest version should reach more than 150 km and stop ballistic missiles."], L_76, L_30, L_TESE, L_MU, L_DEC], src: [S.evo, S.tes, S.dart, S.dart2, S.mu90],
    },
    ppa_light: { main: [m(127, "Gun_127mm")], aa: [m(76, "Gun_76mm_Aft")], mg: MGS, vul: 1, dart: 1, t: "Guns", rows: [L_127, L_76, L_MG, ["No missiles yet", "The Light ships will get them when they are brought up to the Full standard."]], src: [S.ppa, S.vul, S.dart, S.dart2] },
    ppa_full: {
      main: [m(127, "Gun_127mm")], aa: [m(76, "Gun_76mm_Aft")], mg: MGS, vul: 1, dart: 1, vls: { "Aster 30": /^VLS_A50_Lid_0[1-8]/, "Aster 15": /^VLS_A50_Lid_(09|1\d)/ }, asm: "Teseo", box: T12, dec: 1, mu: [78, 4.9, 8.2], hel: 1, abm: 1, abmT: "This ship did it for real in a test in November 2026.",
      rows: [["Aster 30 and Aster 15", "16 cells. They reach about 100 to 120 km and 30 km."], L_127, L_76, L_TESE, L_MU, L_DEC, L_MG], real2: REAL_BMD, src: [S.bmd, S.vul, S.dart, S.dart2, S.tes, S.mu90],
    },
    mmpc: { main: [m(76, "Gun_76mm")], small: both(30, "Gun_30mm"), vls: { "Air defence missile": /^VLS_Fwd_Lid_/ }, dec: 1, rows: [["Air defence missile", "The type has not been chosen."], ["76 mm and 30 mm guns", "As in the builders’ picture. The Italian fit is not decided."], L_DEC], src: [] },
    comandanti: { side: 1, main: [m(76, "Gun_76mm")], small: both(25, "Gun_Mount", true), dart: 1, t: "Guns", rows: [["76 mm gun", "120 rounds a minute. Foscari, of this class, was the test ship for the guided DART shell."], L_25], src: [S.com, S.dart, S.dart2] },
    sirio: { side: 1, small: both(25, "Gun_Mount", true), t: "Guns", rows: [["25 mm guns", "Two. There is room for a 76 mm gun, but none is fitted."]], src: [S.sir] },
    cassiopea: { main: [bare(76, "Gun_76mm")], small: both(25, "Gun_Mount", true), slow: 1, t: "Guns", rows: [["76 mm gun", "An older type taken from scrapped frigates."], L_25], src: [S.cas] },
    ppx: { main: [m(76, "Gun_76mm")], small: both(30, "Gun_30mm"), mg: MGS, dart: 1, t: "Guns", rows: [L_76, L_30, L_MG], src: [S.ppx, S.dart, S.dart2] },
    esploratore: { side: 1, small: [bare(25, "Gun_25mm")], t: "Gun", rows: [["25 mm gun", "About 600 rounds a minute."]], src: [] },
    cabrini: { side: 1, small: [bare(12.7, "Gun_12_7mm")], t: "Gun", rows: [["12.7 mm machine gun", "Aimed and fired from inside the boat."]], src: [] },
    elettra: { small: both(25, "Gun_25mm", true), t: "Guns", rows: [["25 mm guns", "Two, to protect the ship."]], src: [] },
    todaro: { tube: [53, -2, 0], rows: [L_BSA], src: [S.bsa, S.bsw] },
    nfs: { tube: [56, -2, 0], rows: [L_BSA], src: [S.bsa, S.bsw] },
    sauro: { tube: [63, -1.5, 0], a184: 1, rows: [["A184 torpedo", "An older heavy torpedo, electric and steered by wire."]], src: [] },
    horizon_fr: { main: both(76, "Gun_76mm"), mg: MGS, vls: { "Aster 30": /^VLS_Lid_(0\d|1\d|2\d|3[0-2])$/, "Aster 15": /^VLS_Lid_(3[3-9]|4\d)$/ }, asm: "Exocet", box: [["Exocet_1"], ["Exocet_2"]], dec: 1, mu: [77.5, 6.2, 9.9], rows: [L_A30, L_A15, ["Two 76 mm guns", "120 rounds a minute each."], ["Exocet MM40", "The French anti-ship missile. The newest version reaches up to 200 km."], L_MU, L_DEC], src: [S.ast, S.exo, S.mu90] },
    aquitaine: { main: [m(76, "Gun_76mm")], small: both(20, "Gun_20mm"), mg: MGS, vls: { "Aster 15": /^VLS_Aster15_Lid/, MdCN: /^VLS_MdCN_Lid/ }, asm: "Exocet", box: [["Exocet_1"], ["Exocet_2"]], dec: 1, mu: [69.7, 5.5, 9], rows: [["Aster 15", "16 missiles. Reach about 30 km."], ["MdCN", "16 cruise missiles against targets on land, well over 1,000 km away."], ["Exocet MM40", "The French anti-ship missile. The newest version reaches up to 200 km."], ["76 mm gun", "120 rounds a minute."], L_MU, L_DEC], src: [S.mdcn, S.exo, S.mu90] },
  };
  // for the group at sea, where the ships are light models without parts: launch cells and 76 mm guns, in metres
  const AA = {
    ddx: { m: "Aster 30", c: [[148, 13, 0], [82, 17, 0]], g: [[146, 13, 8.7], [146, 13, -8.7], [37, 21, 0]], dart: 1 },
    doria: { m: "Aster 30", c: [[117, 11, 0]], g: [[110, 13, 6.3], [110, 13, -6.3], [38, 18, 5.4]], dart: 1 },
    bersagliere: { m: "Aster 30", c: [[113, 10, 0]], g: [[122, 12, 0], [39, 18, 0]], dart: 1 },
    ppa_full: { m: "Aster 30", c: [[102, 10.5, 0]], g: [[30, 17, -4.6]], dart: 1 },
    fremm_gp: { m: "Aster 30", c: [[115, 9.7, 0]], g: [[39.6, 17, -0.8]], dart: 1 },
    fremm_asw: { m: "Aster 30", c: [[115, 9.7, 0]], g: [[122.6, 12, 0], [39.6, 17, -0.8]], dart: 1 },
    cavour: { m: "Aster 15", c: [[175, 15.6, 19.4], [16.5, 16, -15.2]], g: [[236.7, 19.5, 1], [9.4, 16.6, 14.6]], dart: 1 },
    mmpc: { m: "Air defence missile", c: [[86, 7.8, 0]], g: [[90, 8.8, 0]] },
    trieste: { g: [[203.5, 19, 20], [201.6, 19, -20], [5, 19.5, -0.6]], dart: 1 }, ppa_light: { g: [[30, 17, -4.6]], dart: 1 }, ppx: { g: [[74.6, 9.5, 0]], dart: 1 }, comandanti: { g: [[69.4, 8, 0]], dart: 1 }, san_giusto: { g: [[122, 13.5, 0]] }, cassiopea: { g: [[64.5, 8, 0]] },
  };
  // published reach in km, longest first
  const TE = "Teseo Mk2/E, from 2028", G76 = ["76 mm gun", 16], VU = ["127 mm Vulcano shell", 80], A15 = ["Aster 15", 30];
  const REACH = {
    doria: [["Teseo Mk2/A", 180], ["Aster 30", 120], A15, G76], fremm_gp: [["Teseo Mk2/A", 180], ["Aster 30", 120], VU, A15, G76], fremm_asw: [["Teseo Mk2/A", 180], ["Aster 30", 120], ["Milas", 35], A15, G76],
    ppa_full: [[TE, 350], ["Aster 30", 120], VU, A15, G76], ppa_light: [VU, G76], bersagliere: [["Teseo Mk2/E", 350], ["Aster 30 Block 1NT", 150], G76], ddx: [["Teseo Mk2/E", 350], ["Aster 30 Block 1NT", 150], A15, G76],
    cavour: [A15, G76], trieste: [G76], san_giusto: [G76], comandanti: [G76], cassiopea: [G76], ppx: [G76], todaro: [["Black Shark torpedo", 50]], nfs: [["Black Shark torpedo", 50]],
  };
  // L length, r radius, a push m/s², b [booster length, radius, seconds]
  const MIS = {
    "Aster 30": { k: "sam", L: 2.65, r: 0.09, a: 185, top: 1050, b: [2.25, 0.18, 2.3] },
    "Aster 15": { k: "sam", L: 2.6, r: 0.09, a: 165, top: 900, b: [1.6, 0.18, 1.7] },
    "VL MICA NG": { k: "sam", L: 3.1, r: 0.08, a: 170, top: 850, plain: 1 },
    "Air defence missile": { k: "sam", L: 3.3, r: 0.08, a: 170, top: 850, plain: 1 },
    Mistral: { k: "sam", L: 1.88, r: 0.045, a: 300, top: 830, tube: 1, plain: 1 },
    Teseo: { k: "cruise", L: 4.5, r: 0.2, a: 62, b: [0, 0.2, 2.3], alt: 8, v: 290, box: 1, span: 0.42 },
    Milas: { k: "cruise", L: 6, r: 0.2, a: 55, b: [0, 0.2, 2.3], alt: 70, v: 290, box: 1, span: 0.42, asw: 1 },
    Exocet: { k: "cruise", L: 4.8, r: 0.175, a: 66, b: [1, 0.175, 2.3], alt: 8, v: 290, box: 1, span: 0.42 },
    MdCN: { k: "cruise", L: 5.5, r: 0.25, a: 58, b: [1, 0.25, 3], alt: 34, v: 245, span: 1.25 },
  };

  let F, T, V, UP, Y, glow, C, dummy;
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => ((x = cl((x - a) / (b - a))), x * x * (3 - 2 * x));
  const rn = (a, b) => a + Math.random() * (b - a);
  const zz = (a) => (Math.random() - 0.5) * 2 * a;
  const ease = (dt, k) => 1 - Math.exp(-dt * k);
  const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const touch = matchMedia("(pointer:coarse)").matches;
  const $ = (s) => document.querySelector(s);
  const el = (tag, props = {}, ...kids) => {
    const { on, attr, ...p } = props, e = Object.assign(document.createElement(tag), p);
    if (on) e.onclick = on;
    for (const k in attr || {}) e.setAttribute(k, attr[k]);
    e.append(...kids.flat().filter((x) => x != null && x !== false));
    return e;
  };

  // ---------------------------------------------------------------- light streaks and flashes
  class Glow {
    constructor(max = 1400) {
      this.max = max; this.n = 0; this.fl = []; this.sp = [];
      const g = new T.InstancedBufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
      g.setIndex([0, 1, 2, 0, 2, 3]);
      this.A = ["ia", "ib", "ic"].map((k) => { const a = new T.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); return a; });
      g.instanceCount = 0;
      this.g = g;
      this.px = { value: 0.001 };
      this.mesh = new T.Mesh(g, new T.ShaderMaterial({
        glslVersion: T.GLSL3, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor, uniforms: { px: this.px },
        vertexShader: `in vec4 ia,ib,ic;out vec2 q;out float l;out vec3 c;uniform float px;void main(){vec3 A=(viewMatrix*vec4(ia.xyz,1.)).xyz,B=(viewMatrix*vec4(ib.xyz,1.)).xyz;
if(A.z>-.4&&B.z<-.4)A=mix(B,A,(-.4-B.z)/(A.z-B.z));else if(B.z>-.4&&A.z<-.4)B=mix(A,B,(-.4-A.z)/(B.z-A.z));
vec2 s=B.xy/-B.z-A.xy/-A.z;float L=length(s);bool e=position.x>0.;vec3 P=e?B:A;float w=max(ia.w,px*-P.z);bool pt=L*-P.z<w*.05;s=pt?vec2(1.,0.):s/L;P.xy+=(s*(e?1.:-1.)+vec2(-s.y,s.x)*position.y)*w;l=pt?0.:distance(A,B)/w;q=vec2(e?l+1.:-1.,position.y);c=ic.rgb*(ia.w/w*.8+.2);gl_Position=projectionMatrix*vec4(P,1.);}`,
        fragmentShader: `precision highp float;in vec2 q;in float l;in vec3 c;out vec4 o;void main(){float x=max(max(-q.x,q.x-l),0.),r=length(vec2(x,q.y));float a=(exp(-r*r*5.)-.0067)*(l>0.?mix(.1,1.,clamp(q.x/max(l,.001),0.,1.)):1.);if(a<=0.)discard;o=vec4(c*a,0.);}`,
      }));
      this.mesh.frustumCulled = false; this.mesh.renderOrder = 22;
    }
    put(a, b, w, c, k = 1) {
      if (this.n >= this.max) return;
      const o = this.n++ * 4;
      this.A[0].array.set([a.x, a.y, a.z, w], o); this.A[1].array.set([b.x, b.y, b.z, 0], o); this.A[2].array.set([c[0] * k, c[1] * k, c[2] * k, 1], o);
    }
    flash(p, w, c, life) { this.fl.push({ p: p.clone(), w, c, life, t: 0 }); }
    spark(p, v, life, w, c, g = 9.8) { if (this.sp.length < 420) this.sp.push({ p: p.clone(), v, life, w, c, g, t: 0 }); }
    step(dt) {
      this.fl = this.fl.filter((f) => f.t < f.life);
      for (const f of this.fl) { this.put(f.p, f.p, f.w * (1 + (0.5 * f.t) / f.life), f.c, 1 - (f.t / f.life) ** 2); f.t += dt; }
      this.sp = this.sp.filter((s) => s.t < s.life && s.p.y > -1);
      for (const s of this.sp) {
        s.t += dt; s.v.multiplyScalar(Math.exp(-dt * 0.9)); s.v.y -= s.g * dt; s.p.addScaledVector(s.v, dt);
        this.put(C.copy(s.p).addScaledVector(s.v, -0.05), s.p, s.w, s.c, Math.max(0, 1 - s.t / s.life) ** 1.5);
      }
    }
    flush() {
      this.px.value = (1.1 * Math.tan((F.cam.fov * Math.PI) / 360)) / innerHeight * 2;
      this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; for (const a of this.A) a.needsUpdate = true; this.n = 0;
    }
  }
  const HOT = [14, 11, 7], ORG = [12, 5, 1.4], TRC = [16, 6.5, 1.8];
  const puff = (p, v, o) => F.puffs.add({ x: p.x, y: p.y, z: p.z, vx: v.x, vy: v.y, vz: v.z, life: 3, size: 0.5, grow: 2, op: 0.5, heat: 0, cool: 5, shade: 0.95, drag: 1.8, rise: 0.4, ...o });
  const far = (p) => p.distanceTo(F.cam.position);
  const bang = (f1, f2, dur, g, p) => { const q = p.clone(); setTimeout(() => { const d = far(q); F.snd.burst(f1, f2, dur, Math.min(1.5, (g * 90) / (40 + d)), d / 340); }, 30); };
  let flashI = 0;
  const light = (p, i) => { if (i > flashI) { flashI = i; F.U.flash.value.set(p.x, p.y, p.z, 0); } };
  let hullI = 0; const hullP = [0, 0, 0];
  const hullLight = (s, p, i) => { if (i > hullI) { hullI = i; const q = p.clone().applyMatrix4(s.own.uInv.value); hullP[0] = q.x; hullP[1] = q.y; hullP[2] = q.z; } };

  // ---------------------------------------------------------------- shapes, all pointing along +Y
  const paint = (g, col) => {
    g = g.index ? g.toNonIndexed() : g; g.deleteAttribute("uv");
    const n = g.attributes.position.count, c = new T.Color(col), a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3);
    g.setAttribute("color", new T.BufferAttribute(a, 3)); return g;
  };
  const lathe = (pts, col, seg = 20) => paint(new T.LatheGeometry(pts.map((p) => new T.Vector2(...p)), seg), col);
  const box = (x, y, z, px, py, pz, col) => paint(new T.BoxGeometry(x, y, z).translate(px, py, pz), col);
  // four fins: y0..y1 along the body, r root, span outwards, cut = how far the tip is swept back
  const fins = (y0, y1, r, span, col, cut = 0.5, n = 4, rot = Math.PI / 4, th = 0.02) => Array.from({ length: n }, (_, i) => {
    const sh = new T.Shape([new T.Vector2(r * 0.9, y0), new T.Vector2(r + span, y0), new T.Vector2(r + span, y1 - (y1 - y0) * cut), new T.Vector2(r * 0.9, y1)]);
    return paint(new T.ExtrudeGeometry(sh, { depth: th, bevelEnabled: false }).translate(0, 0, -th / 2).rotateY((i * Math.PI * 2) / n + rot), col);
  });
  const merge = (parts) => {
    const n = parts.reduce((a, g) => a + g.attributes.position.count, 0), g = new T.BufferGeometry();
    for (const k of ["position", "normal", "color"]) { const a = new Float32Array(n * 3); let o = 0; for (const p of parts) { a.set(p.attributes[k].array, o); o += p.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(a, 3)); }
    return g;
  };
  const ogive = (y, L, r, col) => lathe(Array.from({ length: 10 }, (_, i) => [Math.max(0, r * Math.pow(1 - Math.pow(i / 9, 1.6), 0.65)), y + (L * i) / 9]), col);
  const bakes = {};
  const shape = (k) => bakes[k] || (bakes[k] = {
    sam: () => { const { L, r } = MIS["Aster 30"]; return merge([lathe([[0, 0], [r, 0], [r, L * 0.82]], "#dfe2e2"), ogive(L * 0.82, L * 0.18, r, "#cfc6b2"), lathe([[r + 0.003, L * 0.5], [r + 0.003, L * 0.53]], "#c9a227"), ...fins(L * 0.24, L * 0.7, r, 0.13, "#cfd3d3", 0.25, 4, Math.PI / 4, 0.012), ...fins(0.02, 0.3, r, 0.17, "#8f979a", 0.5, 4, Math.PI / 4, 0.014)]); },
    b30: () => boost(2.25, 0.18, "#d8dbdb", 0.32), b15: () => boost(1.6, 0.18, "#d8dbdb", 0.32), b1: () => boost(1, 0.175, "#b6bcbd", 0.26), b2: () => boost(1, 0.25, "#b6bcbd", 0.05),
    mistral: () => merge([lathe([[0, 0], [0.045, 0], [0.045, 1.6]], "#c9cdca", 14), ogive(1.6, 0.26, 0.045, "#22282c"), ...fins(0.05, 0.2, 0.045, 0.07, "#8f979a", 0.4, 4, 0, 0.006), ...fins(1.35, 1.43, 0.045, 0.05, "#8f979a", 0.4, 4, 0, 0.006)]),
    plain: () => merge([lathe([[0, 0], [0.08, 0], [0.08, 2.7]], "#dfe2e2", 16), ogive(2.7, 0.6, 0.08, "#cfc6b2"), ...fins(1.0, 2.0, 0.08, 0.09, "#cfd3d3", 0.2, 4, Math.PI / 4, 0.01), ...fins(0.02, 0.28, 0.08, 0.15, "#8f979a", 0.5, 4, Math.PI / 4, 0.012)]),
    exocet: () => merge([lathe([[0, 0], [0.14, 0], [0.175, 0.4], [0.175, 4.05]], "#dfe2e2"), ogive(4.05, 0.75, 0.175, "#3b4347"), lathe([[0.179, 2.7], [0.179, 2.78]], "#c9a227"), ...fins(1.7, 2.7, 0.175, 0.42, "#c3c9ca", 0.62), ...fins(0.06, 0.45, 0.16, 0.24, "#8f979a", 0.5), box(0.17, 0.8, 0.12, 0, 1.5, -0.2, "#b9bfc0")]),
    mdcn: () => merge([lathe([[0, 0], [0.2, 0], [0.25, 0.5], [0.25, 4.7]], "#aab1b3"), ogive(4.7, 0.8, 0.25, "#8b9396"), ...fins(0.06, 0.5, 0.22, 0.3, "#8f979a", 0.5, 3, Math.PI / 2), box(0.22, 1, 0.16, 0, 1.6, -0.3, "#9aa1a3")]),
    wing: () => merge([box(2.6, 0.42, 0.04, 0, 2.7, 0.05, "#a3abad")]),
    threat: () => merge([lathe([[0, 0], [0.15, 0], [0.19, 0.5], [0.19, 4.2]], "#5b4a44"), ogive(4.2, 1.1, 0.19, "#3c3431"), lathe([[0.195, 3.8], [0.195, 3.95]], "#d9541e"), ...fins(1.9, 2.7, 0.18, 0.5, "#4b3f3a", 0.6), ...fins(0.05, 0.5, 0.17, 0.32, "#4b3f3a", 0.5)]),
    drone: () => merge([lathe([[0, 0], [0.12, 0], [0.24, 0.5], [0.24, 2.3]], "#4c5357"), ogive(2.3, 0.9, 0.24, "#3a4145"), ...[1, -1].map((s) => { const sh = new T.Shape([new T.Vector2(0.1, 0.1), new T.Vector2(1.35, 0.1), new T.Vector2(1.35, 0.55), new T.Vector2(0.1, 2.5)]); return paint(new T.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }).translate(0, 0, -0.03).rotateY(s > 0 ? 0 : Math.PI), "#5a6266"); }), box(0.05, 0.6, 0.5, 1.33, 0.38, 0, "#4c5357"), box(0.05, 0.6, 0.5, -1.33, 0.38, 0, "#4c5357")]),
    f21: () => fish(6, 0.267, "#2f3a3f", "#c9a227"), mu90: () => fish(2.85, 0.162, "#3a464b", "#d9541e"),
    usub: () => merge([lathe([[0, 0], [0.5, 1], [2.2, 9], [3.3, 20], [3.4, 52], [3.1, 60], [2.2, 65], [0, 68]], "#2a3236", 28), box(1.5, 10, 5, 0, 44, 5, "#262d31"), ...fins(4, 9, 1, 4, "#262d31", 0.4, 4, 0, 0.4)]),
    m51: () => merge([lathe([[0, 0], [0.95, 0], [1.15, 0.5], [1.15, 4.4]], "#d6d8d4", 32), lathe([[1.16, 4.4], [1.16, 4.7]], "#2b3135", 32), lathe([[1.15, 4.7], [1.15, 9.2]], "#dfe1dc", 32), lathe([[1.16, 7.2], [1.16, 7.4]], "#2b3135", 32), ogive(9.2, 2.8, 1.15, "#b9b5a6"), lathe([[1.155, 2.2], [1.155, 2.45]], "#a8302a", 32)]),
    m51a: () => merge([lathe([[0, 0], [0.95, 0], [1.15, 0.5], [1.15, 4.5], [0, 4.5]], "#d6d8d4", 32), lathe([[1.155, 2.2], [1.155, 2.45]], "#a8302a", 32)]),
    m51b: () => merge([lathe([[0, 4.5], [0.7, 4.5], [1.15, 4.7], [1.15, 9.2]], "#dfe1dc", 32), lathe([[1.16, 7.2], [1.16, 7.4]], "#2b3135", 32), ogive(9.2, 2.8, 1.15, "#b9b5a6")]),
    hole: () => merge([lathe([[0, 0.06], [1.1, 0.06], [1.2, 0]], "#020303", 28)]), lid: () => merge([lathe([[0, 0.3], [1.0, 0.24], [1.2, 0.1], [1.2, 0], [0, 0]], "#23292c", 28)]),
    capsule: () => merge([lathe([[0, 0], [0.26, 0], [0.265, 5.5], [0.2, 5.9], [0, 6]], "#20272b")]),
    teseo: () => merge([lathe([[0, 0], [0.16, 0], [0.2, 0.4], [0.2, 3.7]], "#dfe2e2"), ogive(3.7, 0.8, 0.2, "#4a5256"), lathe([[0.204, 2.6], [0.204, 2.7]], "#c9a227"), ...fins(1.5, 2.3, 0.2, 0.42, "#c3c9ca", 0.6), ...fins(0.05, 0.4, 0.18, 0.26, "#8f979a", 0.5), ...[0, 1, 2, 3].map((i) => box(0.12, 0.7, 0.12, Math.cos(i * 1.571 + 0.785) * 0.22, 1.2, Math.sin(i * 1.571 + 0.785) * 0.22, "#aab0b2"))]),
    milas: () => merge([lathe([[0, 0], [0.16, 0], [0.2, 0.4], [0.2, 3.1]], "#dfe2e2"), lathe([[0.2, 3.1], [0.17, 3.2], [0.17, 5.7], [0, 6]], "#5d6a6f"), lathe([[0.175, 5.2], [0.175, 5.3]], "#d9541e"), ...fins(1.5, 2.3, 0.2, 0.42, "#c3c9ca", 0.6), ...fins(0.05, 0.4, 0.18, 0.26, "#8f979a", 0.5)]),
    bside: () => { const a = (x) => lathe([[0, 0], [0.09, 0], [0.13, 0.15], [0.13, 1.35], [0, 1.65]], "#b6bcbd", 14).translate(x, 0.05, 0); return merge([a(0.36), a(-0.36)]); },
    dart: () => merge([lathe([[0, 0], [0.03, 0], [0.03, 0.44]], "#c9cdca", 12), ogive(0.44, 0.16, 0.03, "#d08a2a"), ...fins(0.01, 0.1, 0.028, 0.07, "#8f979a", 0.4, 6, 0, 0.005), ...fins(0.4, 0.46, 0.028, 0.045, "#e4e1d6", 0.3, 2, 0, 0.005)]),
    vulc: () => merge([lathe([[0, 0], [0.045, 0], [0.045, 0.85]], "#c9cdca", 14), ogive(0.85, 0.3, 0.045, "#7b8388"), ...fins(0.02, 0.18, 0.043, 0.1, "#8f979a", 0.4, 6, 0, 0.007), ...fins(0.86, 0.95, 0.04, 0.07, "#e4e1d6", 0.3, 4, 0.785, 0.006)]),
    petal: () => merge([box(0.05, 0.42, 0.02, 0, 0, 0, "#b9a06a")]),
    chute: () => merge([paint(new T.SphereGeometry(1, 16, 6, 0, 6.2832, 0, 1.25).translate(0, 2.2, 0), "#d8dad2"), ...[0, 1, 2, 3].map((i) => box(0.015, 2.4, 0.015, Math.cos(i * 1.571) * 0.42, 1.35, Math.sin(i * 1.571) * 0.42, "#8a8f88"))]),
    jdam: () => merge([lathe([[0, 0], [0.12, 0], [0.2, 0.7], [0.2, 2.1]], "#6c7472"), ogive(2.1, 0.75, 0.2, "#6c7472"), lathe([[0.205, 1.9], [0.205, 1.96]], "#c9a227"), ...fins(0.02, 0.45, 0.13, 0.24, "#5a6260", 0.4, 4, 0.785, 0.02), ...fins(1, 1.9, 0.19, 0.09, "#5a6260", 0.4, 4, 0.785, 0.02)]),
    ballistic: () => merge([lathe([[0, 0], [0.33, 0], [0.33, 6.2]], "#6a6458"), ogive(6.2, 2.6, 0.33, "#3a3631"), ...fins(0.05, 0.9, 0.33, 0.5, "#4b463e", 0.5)]),
    prop: () => merge([box(0.95, 0.03, 0.09, 0, -0.08, 0, "#15181a")]),
    hulk: () => merge([box(40, 5, 12, 0, 0.6, 0, "#5a3527"), box(40.4, 0.6, 12.4, 0, 3.2, 0, "#77736a"), box(8, 7, 9, -14, 6.8, 0, "#a39f92"), box(3, 3, 3, -14, 11.6, 0, "#8a877c"), ...[0, 1, 2, 3, 4, 5].map((i) => box(6, 2.6, 2.5, -5 + (i % 3) * 7.5, 4.8, i < 3 ? -3 : 3, ["#d9541e", "#e4e1d6", "#2d5a78"][(i * 2) % 3])), box(0.4, 9, 0.4, 16, 7, 0, "#c9c4b6")]),
    boat: () => { const g = new T.CylinderGeometry(1.25, 0.8, 7.4, 4, 1).rotateY(Math.PI / 4).rotateZ(-Math.PI / 2); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getX(i) > 2) { p.setZ(i, p.getZ(i) * 0.16); p.setY(i, p.getY(i) + 0.4); } g.computeVertexNormals(); return merge([paint(g, "#3d464b"), box(2.2, 0.8, 1.1, -0.6, 1.1, 0, "#2b3236"), box(0.7, 0.9, 1.2, -3.6, 0.7, 0, "#1c2022"), box(0.06, 1.5, 0.06, -1, 2, 0, "#888")]); },
    shard: () => merge([paint(new T.TetrahedronGeometry(0.5), "#2c2624")]),
    cart: () => merge([lathe([[0, 0], [0.065, 0], [0.065, 0.9], [0, 1]], "#b9beb9", 10)]),
  }[k]());
  const boost = (L, r, col, f) => merge([lathe([[0, 0], [r, 0], [r, L - 0.12], [0.09, L]], col), lathe([[r + 0.004, L * 0.3], [r + 0.004, L * 0.36]], "#6f4a28"), ...fins(0.04, 0.5, r, f, "#8f979a", 0.4, 4, Math.PI / 4, 0.02)]);
  const fish = (L, R, col, band) => merge([lathe([[0, 0], [R * 0.35, 0.05], [R, L * 0.13], [R, L * 0.93], [R * 0.8, L * 0.98], [0, L]], col, 24), lathe([[R * 1.01, L * 0.78], [R * 1.01, L * 0.81]], band, 24), ...fins(L * 0.02, L * 0.1, R * 0.5, R * 1.1, "#4a555a", 0.3, 4, Math.PI / 4, 0.02), lathe([[R * 1.15, 0], [R * 1.15, L * 0.03]], "#4a555a", 24)]);
  let MAT;
  const mk = (k) => { const s = grp ? grp[0] : F.by[F.st.id], o = new T.Mesh(shape(k), s ? (s.fwm ??= F.mat(MAT, s)) : MAT); o.castShadow = true; o.frustumCulled = false; F.scene.add(o); return o; };
  const along = (o, d) => o.quaternion.setFromUnitVectors(UP, d);
  // point +Y along d and keep the back of the shape (+Z) upwards
  const flat = (o, d, bank = 0) => { const x = V().crossVectors(d, UP).normalize(), z = V().crossVectors(x, d); o.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, d, z)); if (bank) o.rotateY(bank); };

  // ---------------------------------------------------------------- the world of one engagement
  let run = null, ship = null, dir = null, opt = { follow: true, slow: false };
  let props = [], fishes = [], shells = [], miss = [], tg = [], bits = [], cans = [], clouds = [], marks = [], undo = [], grp = null, gunner = null, rate = 1, auto = 1;
  const cap = (t) => F.cap(t);
  const wpos = (s, a) => (Array.isArray(a) ? V(...a) : a.clone()).applyMatrix4(s.root.matrixWorld);
  const sea = (p) => F.sea(p.x, p.z);
  const mid = (s) => V(s.cx, 6, s.cz);

  // gun mounts: the parts already turn on their own pivots in the models
  function mount(s, d) {
    const key = d.t || "add" + d.add;
    s.fw ??= {};
    if (s.fw[key]) return s.fw[key];
    const P = d.add != null ? s.extra?.[d.add]?.userData.P : s.P;
    if (!P) return null;
    const pick = (re) => Object.values(P).find((o) => re.test(o.name));
    const t = d.add != null ? pick(/_Turret$/) : P[d.t], b = d.add != null ? pick(/_(Barrel|Tubes)$/) : d.b && P[d.b];
    if (!t) return null;
    const o = { s, t, b, k: d.k, G: GUN[d.k], name: d.n, q0: t.quaternion.clone(), bq: b?.quaternion.clone(), bp: b?.position.clone(), yaw: 0, el: 0, rc: 0, want: null, acc: 0 };
    s.root.updateMatrixWorld(true);
    const ref = b || t, inv = ref.matrixWorld.clone().invert(), M = new T.Matrix4(), v = V();
    let best = 0, tip = V(1, b ? 0 : 1.2, 0);
    ref.traverse((n) => {
      if (!n.isMesh) return;
      M.multiplyMatrices(inv, n.matrixWorld);
      const a = n.geometry.attributes.position;
      for (let i = 0; i < a.count; i++) { v.fromBufferAttribute(a, i).applyMatrix4(M); if (Math.abs(v.x) > best) { best = Math.abs(v.x); tip = v.clone(); } }
    });
    if (b) { tip.y *= 0.3; tip.z *= 0.3; }
    o.sg = Math.sign(tip.x) || 1; o.tip = tip;
    // which way the mount itself faces in ship axes when at rest
    const f = V(o.sg, 0, 0).transformDirection(ref.matrixWorld).transformDirection(s.own.uInv.value.copy(s.root.matrixWorld).invert());
    o.base = Math.atan2(-f.z, f.x);
    o.at = t.getWorldPosition(V()).applyMatrix4(s.own.uInv.value);
    return (s.fw[key] = o);
  }
  const piv = (g) => (g.b || g.t).getWorldPosition(V()).add(V(0, g.b ? 0 : 1.2, 0));
  const tipAt = (g) => (g.b || g.t).localToWorld(g.tip.clone());
  function aimAt(g, w) { // w: world direction
    const l = w.clone().transformDirection(g.s.own.uInv.value);
    g.want = { yaw: wrap(Math.atan2(-l.z, l.x) - g.base), el: cl(Math.asin(cl(l.y, -1, 1)), -0.2, 1.3) };
  }
  function stepMount(g, dt) {
    const w = g.want || { yaw: 0, el: 0 }, k = g.G ? g.G.slew : 1.2, dy = wrap(w.yaw - g.yaw);
    g.yaw += cl(dy * ease(dt, 9), -k * dt, k * dt); g.el += cl((w.el - g.el) * ease(dt, 9), -k * dt, k * dt);
    g.on = g.want && Math.abs(dy) < 0.02 && Math.abs(w.el - g.el) < 0.02;
    g.rc *= Math.exp(-dt * 9);
    g.t.quaternion.copy(g.q0).multiply(dummy.setFromAxisAngle(UP, g.yaw));
    if (g.b) { g.b.quaternion.copy(g.bq).multiply(dummy.setFromAxisAngle(V(0, 0, 1), g.el * g.sg)); g.b.position.copy(g.bp).add(V(-g.sg * g.rc * Math.cos(g.el), -g.rc * Math.sin(g.el), 0)); }
  }
  // where to point so that a shell meets the target
  function solve(from, t, v) {
    let k = from.distanceTo(t.p) / v, p = t.p.clone();
    for (let i = 0; i < 4; i++) { p = t.p.clone().addScaledVector(t.v, k); if (t.hulk) p.y = Math.max(p.y, 4); k = from.distanceTo(p) / v; }
    const d = p.clone().sub(from); d.y += 4.9 * k * k;
    return { d: d.normalize(), k, p };
  }
  function shoot(g, d, t, spread) {
    const G = g.G, p = tipAt(g), v = d.clone(), dart = g.k === 76 && t && !t.hulk && kitOf(g.s)?.dart;
    if (spread) v.add(V(zz(spread), zz(spread), zz(spread))).normalize();
    g.rc = G.rec;
    shells.push({ G, p: p.clone(), v: v.multiplyScalar(dart ? 1150 : G.v), t: 0, tg: t, own: g.manual, dart });
    const b = G.big, c = d.clone();
    glow.put(p, p.clone().addScaledVector(c, 1.2 + 3.4 * b), 0.2 + 0.5 * b, ORG, 0.8);
    glow.flash(p.clone().addScaledVector(c, 0.4 + 0.7 * b), 0.3 + 1.1 * b, [9, 6, 3], b > 0.4 ? 0.08 : 0.045);
    light(p, 260 + 2600 * b); hullLight(g.s, p, 200 * b * b + 6);
    if (b > 0.4) {
      for (let i = 0; i < 12 * b; i++) puff(p, c.clone().multiplyScalar(rn(4, 34)).add(V(zz(3), zz(3), zz(3))), { life: rn(1.2, 3), size: 0.35 * b, grow: 2.1 * b, op: 0.4, heat: i < 4 ? 1.1 : 0, cool: 9, shade: 0.9, drag: 4 });
      bang(b > 0.8 ? 1500 : 2300, b > 0.8 ? 60 : 160, b > 0.8 ? 0.75 : 0.3, 0.9 + b * 0.5, p);
    } else { if (Math.random() < 0.4) puff(p, c.clone().multiplyScalar(rn(4, 14)), { life: 0.9, size: 0.15, grow: 0.8, op: 0.22, drag: 4 }); bang(3000, 420, 0.1, 0.55, p); }
  }
  // fire at a target by itself; tight: how good the aim gets
  function engage(g, t, dt, hold) {
    if (!t.alive) { g.acc = 0; return; }
    const G = g.G, s = solve(piv(g), t, g.k === 76 && !t.hulk && kitOf(g.s)?.dart ? 1150 : G.v);
    aimAt(g, s.d);
    if (hold || !g.on) return;
    if (g.cycle === undefined) g.cycle = 0;
    g.cycle -= dt;
    while (g.cycle <= 0) {
      g.cycle += 60 / G.rpm; g.n = (g.n || 0) + 1;
      const walk = G.fuse ? Math.max(0.0012, 0.009 - g.n * 0.0016) : 0.0016 + 0.0012 * Math.sin(g.n * 0.35) ** 2;
      shoot(g, s.d, t, t.hulk ? walk * 0.8 : walk);
    }
  }
  function burst(p, k) {
    glow.flash(p, 1.1 + 1.9 * k, HOT, 0.09); glow.flash(p, 4 * k, [1.6, 0.8, 0.3], 0.14); light(p, 700 * k);
    for (let i = 0; i < 9; i++) puff(p, V(zz(9), zz(9), zz(9)), { life: rn(1.6, 3.6), size: 0.7 * k + 0.3, grow: 2.6 * k + 0.5, op: 0.6, heat: i < 3 ? 1.2 : 0, cool: 7, shade: 0.22, drag: 2.4 });
    for (let i = 0; i < 9; i++) glow.spark(p, V(zz(1), zz(1), zz(1)).normalize().multiplyScalar(rn(20, 70)), rn(0.12, 0.35), 0.06, ORG);
    bang(1100, 90, 0.5, 0.7 * k + 0.2, p);
  }
  function splash(p, k) {
    const q = V(p.x, sea(p), p.z);
    for (let i = 0; i < 7 + 9 * k; i++) puff(q, V(zz(1.6 + k), rn(5, 10 + 9 * k), zz(1.6 + k)), { life: rn(1.1, 1.5 + k), size: 0.35 * k + 0.12, grow: 0.9 * k + 0.4, op: 0.55, shade: 1.25, drag: 0.7, rise: 0, grav: 9 });
    if (k > 0.6) bang(700, 80, 0.7, 0.4 * k, q);
  }
  function boom(p, v, k = 1) {
    glow.flash(p, 4.2 * k, HOT, 0.12); glow.flash(p, 12 * k, [1.3, 0.55, 0.16], 0.3); light(p, 3600 * k);
    for (let i = 0; i < 30 * k + 12; i++) { const d = V(zz(1), zz(1), zz(1)).normalize().multiplyScalar(rn(3, 24) * k).addScaledVector(v, rn(0.02, 0.3)); puff(p, d, { life: rn(2, 6), size: 1.4 * k, grow: 4 * k, op: 0.72, heat: Math.random() < 0.45 ? rn(0.25, 0.8) : 0, cool: rn(1.2, 2.6), shade: rn(0.12, 0.35), drag: 1.7, rise: 1.4 }); }
    for (let i = 0; i < 60 * k; i++) glow.spark(p, V(zz(1), zz(1), zz(1)).normalize().multiplyScalar(rn(20, 100) * k).addScaledVector(v, 0.35), rn(0.5, 1.8), 0.1, ORG);
    for (let i = 0; i < 9; i++) { const o = mk("shard"); o.scale.set(rn(0.4, 1.8), rn(0.2, 0.7), rn(0.3, 1.2)); bits.push({ o, p: p.clone(), v: v.clone().multiplyScalar(rn(0.25, 0.85)).add(V(zz(26), rn(-4, 26), zz(26))), w: V(zz(9), zz(9), zz(9)), t: 0, sm: i < 4 }); }
    bang(900, 40, 1.9, 1.7 * k, p);
  }

  // targets -----------------------------------------------------
  const NAME = { threat: "Incoming missile", drone: "Drone", hulk: "Target hulk", boat: "Drone boat", usub: "Submarine", ballistic: "Ballistic missile" };
  function target(kind, s, az, dist, o = {}) {
    const d = V(Math.cos(az), 0, Math.sin(az)), t = { kind, s, az: d, alive: 1, t: 0, hp: 0, o: mk(kind), v: V(), p: mid(s).addScaledVector(d, dist), hulk: kind === "hulk" || kind === "boat", w: rn(0, 6), ...o };
    if (kind === "drone") { t.pr = new T.Mesh(shape("prop"), t.o.material); t.o.add(t.pr); t.p.y = o.alt || 90; t.v.copy(d).multiplyScalar(-(o.speed || 55)); }
    if (kind === "threat") { t.p.y = 8; t.v.copy(d).multiplyScalar(-235); }
    if (kind === "boat") t.v.copy(d).multiplyScalar(-(o.speed || 17));
    if (kind === "hulk") t.o.rotation.y = -az + (o.turn ?? 1.2);
    if (kind === "usub") { t.p.y = -40; t.v.set(0, 0, 0); }
    if (kind === "ballistic") { t.p.y = 11500; t.v.copy(mid(s)).sub(t.p).setLength(900); }
    tg.push(t);
    return t;
  }
  function kill(t, k = 1) {
    if (!t.alive) return;
    t.alive = 0; t.dead = 0;
    boom(t.p, t.v, k);
    if (t.hulk) { t.burn = 1; } else { F.scene.remove(t.o); }
    if (t.kind === "boat") { t.o.visible = false; splash(t.p, 2.4); }
  }
  function stepTarget(t, dt) {
    t.t += dt;
    if (t.dead != null) t.dead += dt;
    const W0 = F.drift();
    if (t.hulk) {
      if (t.kind === "hulk") t.v.set(-W0.x, 0, -W0.z);
      else if (t.alive) { const a = mid(t.s).sub(t.p).setY(0).normalize(), n = V(-a.z, 0, a.x); t.v.copy(a).multiplyScalar(17).addScaledVector(n, Math.sin(t.t * 0.9 + t.w) * 6); }
      t.p.addScaledVector(t.v, dt); t.p.y = sea(t.p) + (t.kind === "boat" ? 0.35 : 0);
      t.o.position.copy(t.p); if (t.kind === "boat") t.o.position.y -= 0;
      if (t.kind === "boat") { t.o.rotation.set(0, Math.atan2(-t.v.z, t.v.x), 0.07 + 0.05 * Math.sin(t.t * 4), "YZX"); if (t.alive && Math.random() < dt * 50) puff(t.p.clone().addScaledVector(t.v, -0.22), V(zz(2), rn(1, 4), zz(2)), { life: 1.2, size: 0.3, grow: 1.2, op: 0.4, shade: 1.25, grav: 5, drag: 0.8, rise: 0 }); }
      t.o.position.y = t.kind === "boat" ? t.p.y + 0.4 : t.p.y;
      if (t.burn && t.kind === "hulk" && Math.random() < dt * 26) puff(t.p.clone().add(V(zz(6), 5, zz(3))), V(zz(1), rn(2, 6), zz(1)), { life: rn(4, 8), size: 1.6, grow: 3, op: 0.6, heat: rn(0, 1.1), cool: 2.2, shade: 0.12, rise: 3 });
      if (t.sink != null) { t.sink += dt; const k = t.sink; if (!t.h2) { t.o.visible = false; t.h2 = [half(1), half(-1)]; } t.h2.forEach((o, i) => { const g = i ? -1 : 1; o.position.copy(t.o.position); o.position.y += 2.2 * Math.sin(cl(k / 0.9) * Math.PI) - 0.05 * k * k - 0.35 * ss(1, 9, k) * 5; o.rotation.set(0.05 * k * g, t.o.rotation.y, g * (0.16 * ss(0, 0.9, k) + 0.4 * ss(1, 10, k)), "YZX"); }); }
      if (t.kind === "hulk") t.p.y += 4;
      return;
    }
    if (!t.alive) return;
    if (t.kind === "usub") { t.p.x += Math.sin(t.t * 0.4) * dt; t.o.position.copy(t.p).add(V(0, -1, 0)); flat(t.o, V(0.5, 0, 0.87)); t.o.position.addScaledVector(V(0.5, 0, 0.87), -34); return; }
    if (t.kind === "ballistic") { t.p.addScaledVector(t.v, dt); t.o.position.copy(t.p); along(t.o, V().copy(t.v).normalize()); glow.put(t.p.clone().addScaledVector(t.v, 0.002), t.p.clone().addScaledVector(t.v, 0.0095), 0.42, ORG, 0.35); if (Math.random() < dt * 60) puff(t.p, V(), { life: 5, size: 0.8, grow: 1.5, op: 0.16, shade: 1.1 }); return; }
    if (t.kind === "threat") {
      let want = (t.lure || mid(t.s)).clone().sub(t.p).setY(0);
      if (want.dot(t.v) < 0 && !t.past && t.p.distanceTo(mid(t.s)) < 900) t.past = t.t;
      if (t.weave && !t.past) want.applyAxisAngle(UP, 0.5 * Math.sin(t.t * 2.4) * ss(300, 900, t.p.distanceTo(mid(t.s))));
      const a = Math.atan2(t.v.z, t.v.x), b = t.past ? 0 : cl(wrap(Math.atan2(want.z, want.x) - a), -dt * 0.8, dt * 0.8);
      t.bank = mix(t.bank || 0, cl((-b / Math.max(dt, 1e-3)) * 1.1, -0.8, 0.8), ease(dt, 5));
      const y = sea(t.p) + (t.past ? 8 - 9 * ss(1.1, 2.3, t.t - t.past) : 7.5 + 0.6 * Math.sin(t.t * 2));
      t.v.set(Math.cos(a + b) * 235, (y - t.p.y) * 2.4, Math.sin(a + b) * 235);
      if (t.past && t.p.y < sea(t.p) + 1.2 && t.t - t.past > 1.3) { t.alive = 0; t.dead = 0; t.wet = 1; F.scene.remove(t.o); splash(t.p, 3); boom(t.p, V(), 0.5); return; }
      glow.put(t.p.clone().addScaledVector(t.v, -0.012), t.p, 0.4, ORG, 0.6);
      if (Math.random() < dt * 40) puff(t.p.clone().addScaledVector(t.v, -0.02), V(), { life: 2, size: 0.28, grow: 0.9, op: 0.1, shade: 0.85 });
    } else {
      const a = mid(t.s).add(V(0, 10, 0)).sub(t.p), h = Math.hypot(a.x, a.z), sp = t.speed || 55;
      const y = h < 420 ? 12 : t.alt || 90;
      t.v.set((a.x / h) * sp, cl((y - t.p.y) * 0.4, -26, 9) + 2.4 * Math.sin(t.t * 1.1 + t.w), (a.z / h) * sp).add(V(-a.z / h, 0, a.x / h).multiplyScalar(6 * Math.sin(t.t * 0.6 + t.w)));
      t.pr.rotation.y += dt * 40;
    }
    t.p.addScaledVector(t.v, dt);
    t.o.position.copy(t.p); flat(t.o, V().copy(t.v).normalize(), t.bank || 0);
  }

  // one end of the hulk
  function half(g) {
    const k = g > 0 ? "hulkA" : "hulkB";
    if (!bakes[k]) { const a = shape("hulk"), n = a.attributes.position.count, P = a.attributes.position, out = new T.BufferGeometry(), A = {}; for (const q of ["position", "normal", "color"]) A[q] = []; for (let i = 0; i < n; i += 3) { const x = [0, 1, 2].map((j) => P.getX(i + j)); if (Math.max(...x) * g <= 0 && Math.min(...x) * g <= 0 && x.every((v) => v * g <= 0)) continue; for (let j = 0; j < 3; j++) for (const q in A) { const b = a.attributes[q]; let vx = b.getX(i + j); if (q === "position" && vx * g < 0) vx = 0; A[q].push(vx, b.getY(i + j), b.getZ(i + j)); } } for (const q in A) out.setAttribute(q, new T.Float32BufferAttribute(A[q], 3)); bakes[k] = out; }
    const o = mk(k); props.push(o); return o;
  }

  // missiles ----------------------------------------------------
  function launchMissile(s, name, t, o = {}) {
    const M = MIS[name], K = KIT[s.id], q = { name, M, s, tg: t, t: 0, t1: 0, e: 0, ...o };
    const local = (p) => wpos(s, p);
    if (o.from) { q.p = o.from.clone(); q.d = o.dir.clone(); q.v = 26; }
    else if (M.box) {
      const sd = q.side, B = K.box[sd > 0 ? 0 : 1], e = s.P[B[((s.exoN || 0) >> 1) % B.length]];
      const c = (() => { const b = new T.Box3().setFromObject(e); return b.getCenter(V()).applyMatrix4(s.own.uInv.value); })();
      c.x += [0.45, -0.45][(s.exoN = (s.exoN || 0) + 1) % 2]; c.z += sd * 0.6; c.y += 0.4;
      q.p = local(c); q.d = V(0, Math.sin(0.27), sd * Math.cos(0.27)).transformDirection(s.root.matrixWorld); q.v = 24;
    } else if (M.tube) {
      const g = q.g, i = (g.shot = (g.shot || 0) + 1) - 1;
      q.p = g.b.localToWorld(V(g.sg * 0.9, [0.28, 0, -0.28][(i >> 1) % 3], (i & 1 ? 1 : -1) * 0.72)); q.d = q.aimd.clone(); q.v = 38; g.rc = 0.05;
    } else {
      let c;
      if (q.cell) c = q.cell.slice();
      else if (K.vls) {
        s.cell ??= {};
        const ids = Object.keys(s.P).filter((n) => K.vls[name].test(n) && !/_\d+_\d+$/.test(n)).sort(), i = (s.cell[name] = (s.cell[name] ?? -1) + 1) % ids.length, lid = s.P[ids[(i * 5) % ids.length]];
        (s.lids ??= new Map()).set(lid, 2.6);
        const b = new T.Box3().setFromObject(lid);
        c = (lid.userData.fwc ??= b.getCenter(V()).applyMatrix4(s.own.uInv.value).toArray());
      } else { const n = (s.cellN = (s.cellN || 0) + 1); c = K.mis[name].at.slice(); c[0] += [-1.2, 1.2, -0.4, 0.4][n % 4]; c[2] += n & 1 ? 0.5 : -0.5; }
      q.deck = local(c); q.p = q.deck.clone().add(V(0, -(M.L + (M.b?.[0] || 0)), 0)); q.d = V(0, 1, 0).transformDirection(s.root.matrixWorld); q.v = 7;
    }
    q.o = mk(M.k === "cruise" ? { MdCN: "mdcn", Teseo: "teseo", Milas: "milas" }[name] || "exocet" : name === "Mistral" ? "mistral" : M.plain ? "plain" : "sam");
    if (M.b) { q.bo = mk(M.b[0] === 0 ? "bside" : name === "Aster 30" ? "b30" : name === "Aster 15" ? "b15" : name === "MdCN" ? "b2" : "b1"); }
    if (name === "MdCN") { q.wing = new T.Mesh(shape("wing"), q.o.material); q.o.add(q.wing); q.wing.scale.x = 0.05; }
    q.p0 = q.p.clone(); q.u = q.d.clone().multiplyScalar(q.v);
    bang(1000, 70, 2.8, M.tube ? 0.9 : 1.5, q.p);
    miss.push(q);
    return q;
  }
  const turn = (d, w, a) => { const c = Math.acos(cl(d.dot(w), -1, 1)); if (c < 1e-4) return; if (c <= a) return d.copy(w); const x = V().crossVectors(d, w); if (x.lengthSq() < 1e-8) x.set(d.z, 0, -d.x); d.applyAxisAngle(x.normalize(), a).normalize(); };
  function endMissile(q) { q.done = q.done || 1e-6; F.scene.remove(q.o); if (q.bo && !q.sep) F.scene.remove(q.bo); }
  function dropBooster(q) {
    q.sep = 1; bits.push({ o: q.bo, p: q.p.clone(), v: q.u.clone().multiplyScalar(0.8).add(V(zz(5), zz(5), zz(5))), w: V(rn(1, 3), 0, rn(1, 3)), t: 0, big: 1 });
    glow.flash(q.p, 1.6, ORG, 0.1);
  }
  function flyMissile(q, dt) {
    const M = q.M;
    q.t += dt; q.t1 += dt;
    const j = q.t1, bl = M.b ? (q.sep ? 0 : M.b[0]) : 0;
    if (M.b && !q.sep && j > M.b[2]) { dropBooster(q); if (q.lead) cap(M.k === "cruise" ? "The booster falls away and a small jet engine takes over." : "The booster is empty and falls away. The dart flies on alone."); }
    const burn = M.k === "cruise" ? !q.sep : true;
    if (M.k === "sam") {
      const c = q.tg.p.distanceTo(q.p), k = c / (Math.max(q.v, 300) + (q.tg.kind === "ballistic" ? 900 : 0)), aim = q.tg.p.clone().addScaledVector(q.tg.v, k * 0.95).sub(q.p).normalize();
      if (M.tube ? j > 0.08 : j > 0.5) turn(q.d, aim, dt * (M.tube ? 2.6 : 1.5 + Math.max(0, j - 1.1) * 1.7 + (c < 900 ? 3 : 0)));
      if (!M.tube && j > 0.9 && q.lead && !q.c1) { q.c1 = 1; cap("It tips over towards the target and speeds up."); }
      q.v = Math.min(M.top, q.v + (M.a + (j > 0.7 ? 150 : 0)) * dt);
      q.u.lerp(V().copy(q.d).multiplyScalar(q.v), ease(dt, 8)).setLength(q.v);
      if (!q.tg.alive || c < (q.v + (q.tg.kind === "ballistic" ? 900 : 0)) * dt * 1.5 + 5 || j > 14) {
        if (q.miss) { burst(q.p.clone().addScaledVector(q.tg.v, -0.06).add(V(0, 8, 0)), 1.3); q.hit = 0; }
        else if (q.tg.alive && j <= 14) { q.p.copy(q.tg.p); kill(q.tg, 1.15); q.hit = 1; }
        return endMissile(q);
      }
    } else {
      const h = q.tg ? q.tg.p.clone().sub(q.p) : q.head.clone().multiplyScalar(4000), r = Math.hypot(h.x, h.z), H = V(h.x, 0, h.z).normalize();
      if (!q.sep) {
        const up = M.box ? 0.36 - 0.05 * j : mix(1.5, 0.32, ss(0.6, 2.4, j));
        if (j > 0.45) turn(q.d, H.clone().multiplyScalar(Math.cos(up)).setY(Math.sin(up)), dt * 1.15);
        q.v += (M.a + (j > 0.8 ? 26 : 0)) * dt;
      } else {
        const y = sea(q.p) + M.alt, up = r < 380 && q.tg && !M.asw ? Math.atan2(5 - q.p.y, r) : cl((y - q.p.y) * 0.012, -0.4, 0.2);
        turn(q.d, H.clone().multiplyScalar(Math.cos(up)).setY(Math.sin(up)), dt * (r < 380 ? 2.2 : 0.65));
        q.v += (M.v - q.v) * Math.min(1, dt * 0.9);
        if (q.wing) q.wing.scale.x = mix(q.wing.scale.x, 1, ease(dt, 3));
        if (q.lead && !q.c2 && q.p.y < y + 14) { q.c2 = 1; cap(M.asw ? "It cruises towards the submarine with the torpedo as its nose." : q.tg ? "Down low, a few metres above the waves, where ship radars see it late." : "It flies on by itself for a target on land, well over 1,000 km away."); }
      }
      q.u.copy(q.d).multiplyScalar(q.v);
      if (M.asw && r < 130) { q.hit = 1; return endMissile(q); }
      if (q.tg && (r < 10 + q.v * dt || j > 30)) { q.p.copy(q.tg.p); q.tg.p.y += 1; kill(q.tg, 1.7); q.hit = 1; return endMissile(q); }
      if (!q.tg && j > 15) return endMissile(q);
    }
    q.p.addScaledVector(q.u, dt);
    // smoke and flame
    const base = q.p, nz = q.d.clone().multiplyScalar(-0.1).add(base), rr = bl ? M.b[1] : M.r;
    if (burn) {
      const f = ss(0, 0.12, j) * rn(0.9, 1.1), len = rr * (bl ? 42 : 34);
      glow.put(nz.clone().addScaledVector(q.d, -len), nz, rr * 2.7, ORG, 1.25 * f);
      glow.put(nz.clone().addScaledVector(q.d, -len * 0.4), nz, rr * 1.5, HOT, 1.6 * f);
      glow.put(nz, nz, rr * 15, ORG, 0.06 * f);
      light(nz, 1500 * f); if (q.p.y < 90) hullLight(q.s, nz, 320 * (1 - ss(40, 90, q.p.y)));
      const low = q.p.y < 140, gap = low ? cl(q.v * 0.011, 0.8, 1.9) : cl(q.v * 0.013, 2, 8);
      for (q.e += q.v * dt; q.e > gap;) { q.e -= gap; puff(nz.clone().addScaledVector(q.d, -q.e - 0.5), q.d.clone().multiplyScalar(-rn(4, 14)).add(V(zz(1.6), zz(1.6), zz(1.6))), { life: rn(5, 9), size: (low ? 0.5 : 0.9) * (0.4 + rr * 3.4), grow: (low ? 1.8 : 2.1) * (0.4 + rr * 3.4), op: 0.52, heat: rn(0.4, 1), cool: 9, shade: 1, drag: 1.5, rise: 0.35 }); }
      if (q.deck && j < 1.05) for (let n = (j < 0.55 ? 170 : 80) * dt; n > Math.random(); n--) { const a = rn(0, 6.28), v = rn(3, 16); puff(q.deck.clone().add(V(Math.cos(a) * 0.7, 0.3, Math.sin(a) * 0.7)), V(Math.cos(a) * v, rn(1, 13) * (1 - j * 0.5), Math.sin(a) * v), { life: rn(3, 6.5), size: 0.6, grow: 3.1, op: 0.55, heat: j < 0.35 ? rn(0, 0.8) : 0, shade: 0.94, drag: 2.2, rise: 0.9 }); }
      if (!q.deck && j < 0.5) for (let n = (M.tube ? 40 : 120) * dt; n > Math.random(); n--) puff(q.p0, q.d.clone().multiplyScalar(-rn(5, 24)).add(V(zz(3), zz(2), zz(3))), { life: rn(2, 4.6), size: M.tube ? 0.25 : 0.5, grow: M.tube ? 1.2 : 2.7, op: 0.5, heat: j < 0.25 ? rn(0, 1.2) : 0, shade: 0.94, drag: 2.2 });
    } else if (Math.random() < dt * 30) puff(q.p, V(), { life: 1.8, size: 0.22, grow: 0.9, op: 0.09, shade: 0.85 });
    q.o.position.copy(q.p).addScaledVector(q.d, bl);
    M.k === "cruise" && Math.abs(q.d.y) < 0.97 ? flat(q.o, q.d) : along(q.o, q.d);
    if (q.bo && !q.sep) { q.bo.position.copy(q.p); q.bo.quaternion.copy(q.o.quaternion); }
  }

  // decoys ------------------------------------------------------
  const dside = (o) => -(o.userData.side || 1);
  const decks = (s, sd) => { const a = Object.keys(s.P).filter((n) => /^Decoy_/.test(n) && s.P[n].userData.decoy), b = a.filter((n) => !sd || dside(s.P[n]) === sd); return b.length ? b : a; };
  function salvo(s, sd) {
    decks(s, sd).forEach((n, i) => { const side = dside(s.P[n]), b = new T.Box3().setFromObject(s.P[n]), c = b.getCenter(V()); c.y = b.max.y; for (let j = 0; j < 7; j++) cans.push({ c, sd: side, t: -(i * 0.4 + j * 0.16), el: rn(0.72, 0.98), ir: j % 3 === 2, j }); });
  }
  function stepDecoys(dt) {
    cans = cans.filter((q) => {
      q.t += dt; if (q.t < 0) return true;
      if (!q.o) {
        q.o = mk("cart"); q.p = q.c.clone().add(V((q.j - 3) * 0.13, 0, q.sd * 0.3)); q.v = V(zz(0.35) - 0.25, 0, q.sd).normalize().multiplyScalar(Math.cos(q.el)).setY(Math.sin(q.el)).multiplyScalar(rn(43, 52));
        glow.flash(q.p, 1.9, HOT, 0.07); light(q.p, 500); hullLight(ship, q.p, 130); bang(2300, 260, 0.22, 0.8, q.p);
        for (let i = 0; i < 8; i++) puff(q.p, q.v.clone().multiplyScalar(rn(0.05, 0.35)).add(V(zz(2), zz(2), zz(2))), { life: rn(1.4, 3), size: 0.3, grow: 1.7, op: 0.42, heat: i < 2 ? 0.8 : 0, cool: 8, drag: 3.2 });
      }
      q.v.y -= 9.8 * dt; q.p.addScaledVector(q.v, dt); q.o.position.copy(q.p); along(q.o, q.v.clone().normalize());
      if (Math.random() < dt * 44) puff(q.p, V(), { life: 1.5, size: 0.14, grow: 0.6, op: 0.26 });
      if (q.t < 1.5) return true;
      F.scene.remove(q.o); bang(3000, 500, 0.35, 0.7, q.p);
      if (q.ir) { glow.flash(q.p, 9, HOT, 0.12); for (let i = 0; i < 6; i++) clouds.push({ ir: 1, p: q.p.clone(), v: q.v.clone().multiplyScalar(0.35).add(V(zz(13), rn(-2, 9), zz(13))), t: 0, T: rn(5, 7.5) }); }
      else { glow.flash(q.p, 5, HOT, 0.08); clouds.push({ p: q.p.clone(), v: V(), t: 0, T: 11 }); for (let i = 0; i < 18; i++) puff(q.p, V(zz(1), zz(0.7), zz(1)).normalize().multiplyScalar(rn(4, 22)), { life: rn(7, 11), size: 1, grow: 2.5, op: 0.17, shade: 1.35, drag: 2.1, rise: -0.25 }); }
      return false;
    });
    const w = F.drift().x;
    clouds = clouds.filter((c) => {
      c.t += dt; c.p.x -= w * 0.7 * dt;
      if (c.ir) {
        c.v.multiplyScalar(Math.exp(-dt * 1.5)); c.v.y -= 3.4 * dt; c.p.addScaledVector(c.v, dt);
        const k = ss(0, 0.12, c.t) * (1 - ss(c.T - 1, c.T, c.t)) * rn(0.75, 1.1);
        glow.put(c.p, c.p, 0.75, HOT, k * 1.2); glow.put(c.p, c.p, 4.2, ORG, k * 0.1); light(c.p, 420 * k);
        if (Math.random() < dt * 18) puff(c.p, V(zz(0.5) - 2, zz(0.5) + 0.5, zz(0.5)), { life: rn(2.5, 5), size: 0.3, grow: 0.95, op: 0.4, heat: 0.35, cool: 6, shade: 1.05, drag: 1.2 });
      } else { c.p.y -= 0.5 * dt; const r = 4 + 15 * (1 - Math.exp(-c.t * 0.55)); for (let n = 120 * dt * (1 - ss(8, 11, c.t)); n > Math.random(); n--) glow.flash(V(zz(1), zz(0.7), zz(1)).multiplyScalar(r).add(c.p), rn(0.12, 0.3), [2.6, 2.7, 2.8], rn(0.05, 0.14)); }
      return c.t < c.T && c.p.y > sea(c.p);
    });
  }
  const lure = () => { const c = clouds.filter((c) => !c.ir); return c.length ? c.reduce((a, b) => a.add(b.p), V()).divideScalar(c.length) : null; };

  // ---------------------------------------------------------------- camera
  // a shot is a function that returns where the camera is, where it looks and its angle
  let shot = null, shotT = 0;
  const cut = (f, slow) => { if (dir === null && shot && run?.k === "strike" && opt.follow) dir = { p: V(), t: V() }; /* after a drag, the next shot picks the jet up again */ if (!opt.follow || (dir === null && shot)) return; shot = f; shotT = 0; auto = slow || 1; if (!dir) dir = { p: V(), t: V() }; };
  const side = (a) => V(-a.z, 0, a.x);
  // is there a free line between the gun and the camera? the gun itself does not count
  function open(g, from, to) {
    const own = new Set(); g.t.traverse((n) => own.add(n));
    const d = to.clone().sub(from), l = d.length(), rc = new T.Raycaster(from, d.normalize(), 0, l + 1.5);
    return !rc.intersectObjects(g.s.meshes.filter((n) => !own.has(n)), false).length;
  }
  // a: direction to the target. Tries places around the gun until one is not blocked
  function gunShot(g, a, places) {
    const k = g.G?.big >= 0.5 ? 1 : 0.42, p = piv(g), inv = g.s.root.matrixWorld.clone().invert(), f = a.clone().setY(0).normalize(), r = side(f);
    const mk = ([b, o, u]) => p.clone().addScaledVector(f, b * k).addScaledVector(r, o * k).add(V(0, u * k, 0));
    const from = p.clone().add(V(0, 0.7 * k, 0)), best = places.find((q) => open(g, from, mk(q))) || places.at(-1), rel = mk(best).applyMatrix4(inv), look = best[0] < 0 ? 13 : 2.5;
    return () => ({ p: rel.clone().applyMatrix4(g.s.root.matrixWorld), t: piv(g).addScaledVector(f, look * k).add(V(0, 0.8 * k, 0)), f: 48 });
  }
  const onGun = (g, a) => gunShot(g, a, [...(kitOf(g.s)?.side && g.G.big < 0.5 ? [[0.1, 13, 3], [0.1, -13, 3], [3, 12, 3.4], [3, -12, 3.4]] : []), [-9.5, 4.4, 3.2], [-9.5, -4.4, 3.2], [-6.5, 9, 3.4], [-6.5, -9, 3.4], [-2.5, 11, 3.2], [-2.5, -11, 3.2], [-7, 3, 8], [-7, -3, 8], [-2, 9, 9]]);
  const gunFront = (g, a) => { const u = side(a).x > 0 ? 1 : -1; return gunShot(g, a, [[4, 12 * u, 1.5], [7, 11 * u, 2], [4, -12 * u, 1.5], [7, -11 * u, 2], [11, 6 * u, 3], [11, -6 * u, 3], [9, 0, 6]]); };
  const nearTarget = (t, k = 1) => { let l = null; return () => { const a = t.az, r = side(a); if (t.alive || !l) l = t.p.clone(); return { p: l.clone().addScaledVector(a, 24 * k).addScaledVector(r, 15 * k).add(V(0, t.hulk ? 9 * k : 5 * k, 0)), t: l.clone(), f: 40 }; }; };
  const behindTarget = (t) => () => { const a = V().copy(t.v).setY(0).normalize(), r = side(a); return { p: t.p.clone().addScaledVector(a, -15).addScaledVector(r, 5).add(V(0, 4.2, 0)), t: t.p.clone().addScaledVector(a, 26), f: 42 }; };
  const atLaunch = (q) => { const s = q.s, c = (q.deck || q.p0).clone(), l = c.clone().applyMatrix4(s.own.uInv.value), sg = q.side || (Math.abs(l.z) > 6 ? Math.sign(l.z) : Math.sign(q.az?.z) || 1), k = q.M.tube ? 0.5 : 1, p = c.clone().add(V(q.M.box ? 20 : -26 * k, 8 * k, sg * (q.M.box ? 34 : 50) * k)), t = c.clone().add(V(0, 6, 0)); return (dt) => { t.lerp(q.p, ease(dt, q.M.k === "sam" && !q.M.tube ? 2.6 : 7)); return { p, t, f: 56 }; }; };
  const chase = (q) => { let d = null; return (dt) => { d ? d.lerp(q.d, ease(dt, 5)).normalize() : (d = q.d.clone()); const r = V(-d.z, 0, d.x).normalize(), k = q.M.tube ? 0.6 : 1; return { p: q.p.clone().addScaledVector(d, -17 * k).addScaledVector(r, 5 * k).add(V(0, 4 * k, 0)), t: q.p.clone().addScaledVector(d, 30), f: 50 }; }; };
  const meet = (t) => { const a = t.az, r = side(a); let l = null; return () => { if (t.alive || !l) l = t.p.clone(); return { p: l.clone().addScaledVector(r, 46).addScaledVector(a, 24).add(V(0, 9, 0)), t: l.clone().addScaledVector(a, -7), f: 44 }; }; };
  const shipWide = (s, az) => { const a = V(Math.cos(az), 0, Math.sin(az)), r = side(a), c = mid(s), k = Math.max(0.75, s.L / 150); return () => ({ p: c.clone().addScaledVector(a, -74 * k).addScaledVector(r, 34 * k).add(V(0, 26 * k, 0)), t: c.clone().addScaledVector(a, 60 * k).addScaledVector(r, 14).add(V(0, 26, 0)), f: 62 }); };
  function cam(dt) {
    if (gunner) return gunCam(dt);
    if (!dir || !shot) return false;
    shotT += dt;
    const o = shot(dt), c = F.cam;
    c.position.copy(o.p); c.position.y = F.st.env === "under" ? Math.min(c.position.y, -1.6) : Math.max(c.position.y, F.sea(o.p.x, o.p.z) + 1.6);
    c.fov = o.f * (F.phone() ? 1.3 : 1); c.near = 0.3; c.far = 6e4; c.up.set(0, 1, 0); c.updateProjectionMatrix(); c.lookAt(o.t); c.updateMatrixWorld();
    F.ctl.target.copy(o.t);
    return true;
  }

  // ---------------------------------------------------------------- what the buttons do
  const kitOf = (s) => KIT[s?.id];
  const sunSide = () => Math.sign(F.U.sunDir.value.z) || 1;
  const mounts = (s, list) => (list || []).map((d) => mount(s, d)).filter(Boolean);
  const facing = (gs, sg) => { const f = gs.filter((g) => Math.abs(g.at.z) < 2 || Math.sign(g.at.z) === sg); return f.length ? f : gs; };
  const missiles = (K) => [...Object.keys(K.vls || {}), ...Object.keys(K.mis || {})].filter((n) => MIS[n].k === "sam");
  function layers(s) {
    const K = kitOf(s), L = missiles(K).map((n) => ({ k: "mis", n }));
    if (K.dec) L.push({ k: "dec" });
    if (K.main) L.push({ k: "gun", n: K.aa ? GUN[K.aa[0].k].n : GUN[K.main[0].k].n });
    return L.length > 1 ? L : [];
  }
  // change between the view above and below the surface without losing the camera
  function env(e) { const d = dir, s = shot; F.setEnv(e); dir = d; shot = s; }
  function begin(k, r) {
    const s = F.by[F.st.id];
    if (!s) return;
    F.stopOp(true); F.mode(null);
    W.on = 1; document.body.classList.add("fwon"); ship = s; run = { k, t: 0, ...r }; shot = null; dir = opt.follow ? { p: V(), t: V() } : null; auto = 1;
    if (s.sub) { W.back = F.st.depth; const d = dir; F.setDepth("deep"); s.dy = s.dyT; s.vy = 0; dir = d; } else if (F.st.env === "under") env("sea");
    F.puffs.p.length = 0;
    s.root.updateMatrixWorld(true); s.own.uInv.value.copy(s.root.matrixWorld).invert();
    $("#panel").classList.remove("open"); F.reframe(); F.retag();
    return s;
  }
  const after = (fn) => { fn(); F.ui(); };
  // work out the launcher that turns, if the missile comes from one
  function sadral(s, sg) {
    const M = kitOf(s).mis?.Mistral; if (!M) return null;
    const i = kitOf(s).add?.findIndex((a) => a[0] === "sadral") ?? -1;
    const g = mount(s, i >= 0 ? { add: i, k: 0 } : { t: M.sadral + "_Turret", b: M.sadral + "_Tubes", k: 0 });
    return g;
  }
  function fireMissile(name) {
    const s = begin("mis", { name }), M = MIS[name];
    const g = M.tube && sadral(s), sg = g && Math.abs(g.at.z) > 3 ? Math.sign(g.at.z) : sunSide(), az = sg * 1.2;
    if (M.k === "cruise") {
      const sd = M.box ? sunSide() : 0;
      run.tg = M.box ? target("hulk", s, sd * 1.5, 3300) : null;
      run.q = null; run.fire = () => launchMissile(s, name, run.tg, { side: sd, lead: 1, head: V(Math.cos(0.5), 0, 0.5), az: V(0, 0, sd || 1) });
      cap(M.box ? name + " against an old hulk. A real shot would be far over the horizon." : "MdCN, the navy’s cruise missile, leaves its cell.");
      run.wait = 0.8; cut(shipWide(s, M.box ? sd * 1.3 : 0.9));
    } else {
      run.tg = target("drone", s, az, M.tube ? 2100 : 3900, { alt: M.tube ? 80 : 150 });
      run.wait = M.tube ? 2.4 : 1.4; run.g = g;
      run.fire = () => launchMissile(s, name, run.tg, { lead: 1, g, aimd: g && dirOf(g), az: run.tg.az });
      cap(M.tube ? "The launcher turns towards a drone." : "A drone comes in. The ship answers with one " + name + ".");
      cut(M.tube ? onGun(g, run.tg.az) : behindTarget(run.tg));
    }
    run.step = (dt) => {
      const r = run;
      if (r.g && r.tg?.alive) aimAt(r.g, r.tg.p.clone().addScaledVector(r.tg.v, 2).sub(piv(r.g)).normalize());
      if (!r.q) { if (r.t > r.wait && (!r.g || r.g.on || r.t > 4)) { r.q = r.fire(); cut(atLaunch(r.q)); cap(M.tube ? "It leaves the tube and homes on the heat of its target." : M.box ? "The booster kicks it out of its box." : "The motor lights inside the cell and it climbs straight up."); } return; }
      watch(r.q, r);
      if (r.q.done) { r.q.done += dt; if (r.q.hit && !r.said) { r.said = 1; cap(M.box ? "Hit." : "Intercept. Real ones happen much farther away."); } if (r.q.done > (M.box ? 6 : 3.6)) return finish(); }
    };
    after(() => {});
  }
  // camera for one missile, from launch to hit
  function watch(q, r) {
    if (!q || q.done) return;
    if (!q.w1 && q.t > (q.M.tube ? 0.7 : q.M.k === "sam" ? 1.35 : q.from ? 1.1 : 1.8)) { q.w1 = 1; cut(chase(q)); }
    if (q.tg && !q.w2) { const c = q.p.distanceTo(q.tg.p) / Math.max(200, q.v + q.tg.v.length()); if (c < 0.85 && q.w1) { q.w2 = 1; cut(q.M.k === "cruise" ? nearTarget(q.tg, 2.2) : meet(q.tg), q.M.k === "cruise" ? 1 : 0.4); } }
  }
  function fireGuns(kind, list, tgt) {
    const s = begin("gun", {}), K = kitOf(s); let sg = sunSide(), gs = mounts(s, list);
    gs = facing(gs, sg); if (Math.abs(gs[0].at.z) > 2) sg = Math.sign(gs[0].at.z);
    if (kind !== "main") gs = gs.slice(0, 1);
    const G = gs[0].G, fwd = Math.abs(gs[0].at.z) <= 2 && gs[0].base === 0, az = sg * (gs[0].at.x < s.L * 0.4 ? 1.75 : gs[0].at.x > s.L * 0.6 ? 1.05 : 1.4);
    const dist = tgt === "hulk" ? 1500 : tgt === "boat" ? G.open * 0.75 : G.open + 120;
    const t = (run.tg = target(tgt, s, az, dist, { alt: G.big > 0.4 ? 110 : 60 }));
    gs.forEach((g, i) => { g.n = 0; g.cycle = 0.3 + (i * 30) / G.rpm; });
    const nm = gs[0].name;
    cap(tgt === "drone" ? `${nm} against a drone.` : tgt === "boat" ? `${nm} against a drone boat.` : `${nm} against an old hulk.`);
    cut(onGun(gs[0], t.az));
    let at = 0;
    run.step = (dt) => {
      const r = run;
      gs.forEach((g) => { engage(g, t, dt, tgt === "hulk" && g.n >= (G.big > 0.4 ? (G.rpm < 60 ? 5 : 12) : 60) / gs.length); });
      if (gs[0].n > 0 && !at) at = r.t;
      const u = at ? r.t - at : 0;
      if (u > 0.4 && !r.c1) { r.c1 = 1; cap((K.slow && gs[0].k === 76 ? "An older gun, slower than the newer 76 mm." : G.cap || `${G.rpm} rounds a minute.`) + (G.fuse && tgt === "drone" ? (K.dart && gs[0].k === 76 ? " These are guided shells that steer." : " The shells burst beside the target.") : "")); }
      if (u > 1.5 && !r.s1) { r.s1 = 1; cut(gunFront(gs[0], t.az)); }
      if (u > (G.rpm < 60 ? 3.6 : 2.6) && !r.s2) { r.s2 = 1; cut(nearTarget(t, tgt === "hulk" ? 2.4 : tgt === "boat" ? 1.2 : 0.8)); }
      if (t.hulk && tgt === "hulk" ? gs[0].n >= (G.rpm < 60 ? 5 : 12) / gs.length : !t.alive) { r.e = (r.e || 0) + dt; if (!t.alive && !r.c2 && tgt !== "hulk") { r.c2 = 1; cap(tgt === "boat" ? "Drone boat stopped." : "Drone down."); } if (r.e > (tgt === "hulk" ? 6 : 3.4)) finish(); }
      if (r.t > 40) finish();
    };
    after(() => {});
  }
  const WORD = ["no", "one", "two", "three", "four", "five"];
  function demo() {
    const s = begin("demo", {}), L = layers(s), g0 = L.some((l) => l.n === "Mistral") && sadral(s), sg = g0 && Math.abs(g0.at.z) > 3 ? Math.sign(g0.at.z) : sunSide(), az = sg * 1.22;
    const t = (run.tg = target("threat", s, az, 5300)), R = (x) => Math.hypot(t.p.x - s.cx, t.p.z - s.cz) < x;
    const fire = L.map((l, i) => (l.k === "mis" ? (l.n === "Mistral" ? (i ? 2500 : 2700) : i ? 3150 : 4650) : l.k === "dec" ? 2250 : 1500));
    if (L.length === 2 && L[0].k !== "mis") fire[0] = 2250;
    let i = -1, q = null, guns = null;
    cap(`One missile comes in low over the waves. ${s.d.n} has ${WORD[L.length]} layers against it.`);
    cut(behindTarget(t));
    if (g0) g0.n = 0;
    run.step = (dt) => {
      const r = run;
      if (g0 && t.alive && R(3300)) aimAt(g0, t.p.clone().addScaledVector(t.v, 1.6).sub(piv(g0)).add(V(0, 60, 0)).normalize());
      const n = L[i + 1];
      if (n && t.alive && R(fire[i + 1])) {
        i++; r.lt = 0;
        const last = i === L.length - 1;
        if (n.k === "mis") {
          q = launchMissile(s, n.n, t, { miss: !last, g: g0, aimd: n.n === "Mistral" && g0 ? dirOf(g0) : null, az: t.az });
          cap(i ? `Closer in: ${n.n}.` : n.n === "Mistral" ? "First layer: a heat-seeking Mistral." : `The first layer goes out far from the ship: ${n.n}.`); cut(atLaunch(q));
        } else if (n.k === "dec") { salvo(s, sg); cap(i ? "Next, decoys: clouds of foil and hot flares that look like a ship." : "First, decoys: clouds of foil and hot flares that look like a ship."); cut(shipWide(s, az)); r.dec = 1; }
        else { guns = facing(mounts(s, kitOf(s).aa || kitOf(s).main), sg); guns.forEach((g, j) => { g.n = 0; g.cycle = 0.05 + (j * 30) / g.G.rpm; }); t.lure = null; cap(`Last layer: the ${n.n}.`); cut(onGun(guns[0], t.az)); }
      }
      r.lt = (r.lt || 0) + dt;
      // turn the gun early, so that it is ready
      if (!guns && L.at(-1).k === "gun" && R(2600) && t.alive) facing(mounts(s, kitOf(s).aa || kitOf(s).main), sg).forEach((g) => aimAt(g, solve(piv(g), t, g.G.v).d));
      if (r.dec) { const c = lure(); if (c && !guns) { t.lure = c; if (!r.d1) { r.d1 = 1; cap("The missile turns towards the clouds. Suppose it is not fooled for long."); } } }
      if (q) { watch(q, r); if (q.done && !q.said) { q.said = 1; if (q.miss) cap(`Here the ${q.name} misses on purpose, so that you can see the next layer.`); } }
      if (guns) { guns.forEach((g) => engage(g, t, dt)); if (r.lt > 2.1 && !r.g2) { r.g2 = 1; cut(nearTarget(t, 0.9)); } }
      if (!t.alive) { r.e = (r.e || 0) + dt; if (!r.fin) { r.fin = 1; cap(t.wet ? "It missed the ship and fell into the sea." : "Stopped at the last layer. Real ships try to stop it at the first."); } if (r.e > 4) finish(); }
      if (r.t > 60) finish();
    };
    after(() => {});
  }
  const dirOf = (g) => V(g.sg, 0, 0).transformDirection(g.b.matrixWorld);
  function decoysOnly() {
    const s = begin("dec", {}), sg = sunSide(), t = (run.tg = target("threat", s, sg * 1.25, 2900));
    salvo(s, sg); cap("Decoys go up between the ship and the missile."); cut(shipWide(s, sg * 1.25));
    run.step = (dt) => {
      const c = lure(); if (c && !t.past) t.lure = c;
      if (run.t > 4.2 && !run.a) { run.a = 1; cap("The missile’s own radar now sees a second ship, and it turns towards that one."); cut(behindTarget(t)); }
      if (t.past && !run.b) { run.b = 1; cap("It flies through the decoys and misses."); }
      if (!t.alive) { run.e = (run.e || 0) + dt; if (run.e > 2.6) return finish(); }
      if (run.t > 25) finish();
    };
    after(() => {});
  }

  // ---------------------------------------------------------------- under water
  const bubbles = (p, n, k = 1, up = 1.6) => { for (; n > Math.random(); n--) puff(p.clone().add(V(zz(0.4 * k), zz(0.4 * k), zz(0.4 * k))), V(zz(1.2 * k), rn(0, 1) * k, zz(1.2 * k)), { life: rn(1.4, 3.4), size: 0.1 * k, grow: 0.42 * k, op: 0.2, shade: 1.3, drag: 1.6, rise: up }); };
  // water thrown up by an explosion below the surface
  function column(p, k) {
    const q = V(p.x, sea(p), p.z);
    for (let i = 0; i < 150 * k; i++) { const a = rn(0, 6.28), w = rn(0, 1), v = rn(12, 52) * (1 - 0.55 * w) * Math.sqrt(k); puff(q.clone().add(V(Math.cos(a) * w * 7 * k, 0, Math.sin(a) * w * 7 * k)), V(Math.cos(a) * w * 13, v, Math.sin(a) * w * 13), { life: rn(3, 6.5), size: 1.3 * k, grow: 2.7 * k, op: 0.75, shade: 1.15, drag: 0.35, rise: 0, grav: 9.5 }); }
    for (let i = 0; i < 46 * k; i++) { const a = rn(0, 6.28); puff(q, V(Math.cos(a) * rn(14, 34), rn(2, 8), Math.sin(a) * rn(14, 34)), { life: rn(3, 5), size: 1.4 * k, grow: 3.4 * k, op: 0.5, shade: 1.2, drag: 1.1, rise: 0, grav: 2 }); }
    bang(420, 30, 3.2, 1.9 * k, q);
  }
  function blast(p, k) {
    glow.flash(p, 5 * k, HOT, 0.16); glow.flash(p, 17 * k, [0.7, 1.5, 1.7], 0.4);
    for (let i = 0; i < 110 * k; i++) puff(p, V(zz(1), zz(1), zz(1)).normalize().multiplyScalar(rn(5, 32) * k), { life: rn(2, 5), size: 0.9 * k, grow: 2.6 * k, op: 0.34, heat: i < 8 ? 0.6 : 0, shade: 0.95, drag: 2, rise: 5 });
    bang(260, 28, 2.8, 1.8, p);
  }
  // f: { o, p, d, v, tg, deep }. It flies through the air first if it starts above the water
  function stepFish(f, dt) {
    f.t += dt;
    if (f.air) {
      if (f.t > 0.2) f.u.y -= 9.8 * dt; f.p.addScaledVector(f.u, dt); turn(f.d, f.u.clone().normalize(), dt * 1.1);
      if (f.p.y < sea(f.p)) { f.air = 0; f.wet = f.t; splash(f.p, 1.6); f.v = 16; bang(900, 90, 0.8, 0.8, f.p); }
    } else {
      const h = f.tg.p.clone().sub(f.p), r = h.length(); h.y = (f.deep ?? f.tg.p.y) - f.p.y; if (r > 90) h.y = Math.max(h.y, -r * 0.35);
      f.v += (f.top - f.v) * ease(dt, 0.9);
      if (f.t - (f.wet || 0) > (f.wet ? 0.25 : 0.9)) turn(f.d, h.normalize(), dt * 0.9);
      f.p.addScaledVector(f.d, f.v * dt);
      bubbles(f.p, dt * 70, f.big ? 1 : 0.7);
      if (r < f.hit) f.done = 1;
    }
    f.o.position.copy(f.p); flat(f.o, f.d); f.o.rotateY(0);
  }
  const chaseFish = (f, k) => () => { const d = f.d.clone().setY(f.d.y * 0.6).normalize(), r = side(d).setY(0).normalize(); return { p: f.p.clone().addScaledVector(d, -9.5 * k).addScaledVector(r, 4.4 * k).add(V(0, 2.4 * k, 0)), t: f.p.clone().addScaledVector(d, 11 * k), f: 50 }; };
  // the torpedo under water, the hit and the view back at the surface
  function hunt(r, f, t, sg, dt) {
      if (f && !f.air && !r.a && f.t - f.wet > 0.8) { r.a = 1; env("under"); cut(chaseFish(f, 0.8)); cap("Under water it steers by itself and listens for the submarine."); F.snd.ping(); r.pg = 2; }
      if (r.a && !f.done) { r.pg -= dt; if (r.pg < 0) { r.pg = 1.5; F.snd.ping(); } if (!r.n && f.p.distanceTo(t.p) < 75) { r.n = 1; const c = t.p.clone(); cut(() => ({ p: c.clone().add(V(-16, 13, -sg * 42)), t: c.clone().add(V(0, 0, 0)), f: 50 }), 0.6); } }
      if (f?.done && !r.h) { r.h = 1; F.scene.remove(f.o); blast(f.p, 0.9); t.alive = 0; cap(r.end || "Hit. The ship’s helicopter can carry the same torpedo."); }
      if (r.h) { r.h += dt; if (r.h > 3.2 && !r.up) { r.up = 1; env("sea"); const c = V(t.p.x, 0, t.p.z); const a = t.az, h = side(a); r.x = c; cut(() => ({ p: c.clone().addScaledVector(a, 80).addScaledVector(h, 34).add(V(0, 13, 0)), t: c.clone().addScaledVector(a, -30).add(V(0, 9, 0)), f: 46 })); column(c, 0.7); cap("On the surface there is only a burst of white water."); } if (r.h > 7.5) return finish(), 1; }
  }
  // tubes on each side. FREMM EVO and FDI XL are our guess
  const MU_N = { horizon_fr: 2, doria: 1, aquitaine: 2, alsace: 2, fdi: 2, fdi_xl: 2, fremm_gp: 3, fremm_asw: 3, bersagliere: 3, ppa_full: 3, ddx: 3 };
  function torpedo() {
    const s = begin("torp", {}), K = kitOf(s), sg = sunSide(), t = (run.tg = target("usub", s, sg * 1.15, 270));
    const a = K.mu, at = V(a[0], a[1], a[2] * sg), out = V(0.12, 0, sg).normalize(); let f = null; const D = FRP.door(s, a, sg, MU_N[s.id] || 2, mk); W.door = D;
    cap("A submarine is close by. The frigate answers with a light torpedo.");
    cut(() => { const c = wpos(s, [a[0] + 0.5, a[1] - 0.9, (D.z + 1) * sg]); if (f) c.lerp(f.p, 0.6 * ss(0, 0.6, f.t)); return { p: wpos(s, [a[0] + 10, a[1] + 1.8, (D.z + 9) * sg]), t: c, f: 46 }; });
    run.step = (dt) => {
      const r = run; D.open((r.t - 0.5) / 1.1);
      if (!f && r.t > 2.1) {
        const L = D.fire(), d = L.d, p = L.p.clone().addScaledVector(d, 3.2);
        f = { o: mk("mu90"), p: L.p.clone(), d: d.clone(), u: d.clone().multiplyScalar(15), v: 15, t: 0, air: 1, tg: t, top: 25.7, hit: 5 }; f.o.material = D.mat; f.o.position.copy(f.p); fishes.push(f);
        for (let i = 0; i < 26; i++) puff(p, d.clone().multiplyScalar(rn(4, 18)).add(V(zz(2), zz(2), zz(2))), { life: rn(0.7, 1.8), size: 0.3, grow: 1.5, op: 0.5, shade: 1.1, drag: 3 });
        bang(1600, 200, 0.6, 1, p); cap("A door in the side is open. Compressed air throws the torpedo out of its tube.");
      }
      if (hunt(r, f, t, sg, dt)) return;
      if (r.t > 45) finish();
    };
    after(() => {});
  }
  // break the hulk in two: both halves are drawn from the same shape and tilt as they sink
  function breakUp(t) { t.sink = 0; }
  function heavy() {
    const s = begin("heavy", {}), K = kitOf(s), t = (run.tg = target("hulk", s, 0.42, 430, { turn: 1.45 })); let f = null;
    cap("A heavy torpedo leaves the bow. The target is an old hulk on the surface.");
    cut(() => ({ p: wpos(s, [s.L + 17, 5, 15]), t: wpos(s, [s.L - 7, -2.5, 0]), f: 50 }));
    run.step = (dt) => {
      const r = run;
      if (!f && r.t > 0.9) { const d = V(1, 0, 0).transformDirection(s.root.matrixWorld); f = { o: mk("f21"), p: wpos(s, K.tube), d, v: 13, t: 0, tg: t, top: K.a184 ? 19 : 25.7, hit: 9, deep: -9, big: 1 }; fishes.push(f); bang(500, 60, 1.1, 1, f.p); }
      if (f && f.t < 1.6) bubbles(wpos(s, [s.L - 1, K.tube[1], K.tube[2]]), dt * 60, 1.3);
      if (f && f.t > 2.3 && !r.a) { r.a = 1; cut(chaseFish(f, 1.35)); cap((K.a184 ? "It runs" : "It runs at up to 50 knots,") + " on a wire that lets the crew steer it."); F.snd.ping(); r.pg = 2; }
      if (r.a && !f.done) { r.pg -= dt; if (r.pg < 0) { r.pg = 1.6; F.snd.ping(); }
        if (!r.n && Math.hypot(f.p.x - t.p.x, f.p.z - t.p.z) < 95) { r.n = 1; cap("It goes under the ship instead of hitting the side."); const c = t.p.clone(); cut(() => ({ p: V(c.x - 14, -27, c.z - 40), t: V(c.x, -5, c.z), f: 54 }), 0.7); }
        if (Math.hypot(f.p.x - t.p.x, f.p.z - t.p.z) < 5) f.done = 1; }
      if (f?.done && !r.h) { r.h = 0.001; F.scene.remove(f.o); blast(f.p, 1.3); }
      if (r.h) { r.h += dt; if (r.h > 0.75 && !r.up) { r.up = 1; env("sea"); const c = V(t.p.x, 0, t.p.z); cut(() => ({ p: V(t.p.x + 76, 15, t.p.z + 60), t: V(t.p.x, 14, t.p.z), f: 50 })); column(c, 1.5); boom(c.clone().setY(6), V(0, 10, 0), 0.9); breakUp(t); cap("The blast lifts the ship and breaks its back."); } if (r.h > 11) return finish(); }
      if (r.t > 60) finish();
    };
    after(() => {});
  }
  const lookBack = (q) => { let d = null; return (dt) => { d ? d.lerp(q.d, ease(dt, 4)).normalize() : (d = q.d.clone()); const r = V(-d.z, 0, d.x); r.lengthSq() < 1e-4 ? r.set(1, 0, 0) : r.normalize(); return { p: q.p.clone().addScaledVector(d, 15).addScaledVector(r, 9), t: q.p.clone().addScaledVector(d, -7), f: 52 }; }; };
  const meetUp = (q, t, g) => { let end = null; return () => { if ((q.done || !t.alive) && !end) end = t.p.clone(); const c = end || t.p.clone().addScaledVector(t.v, q.p.distanceTo(t.p) / (q.v + 900)); return { p: c.clone().addScaledVector(g, 92).addScaledVector(t.az, -26).add(V(0, -46, 0)), t: c, f: 54 }; }; };
  function abm() {
    const s = begin("abm", {}), t = (run.tg = target("ballistic", s, sunSide() * 1.1, 4200)); let q = null;
    cap("A ballistic missile falls towards the ship from far above.");
    cut(() => { const d = V().copy(t.v).normalize(), r = side(t.az); return { p: t.p.clone().addScaledVector(d, 21).addScaledVector(r, 13).add(V(0, -5, 0)), t: t.p.clone().addScaledVector(d, 3), f: 50 }; });
    run.step = (dt) => {
      const r = run;
      if (!q && r.t > 2.6) { q = launchMissile(s, "Aster 30", t, { az: t.az }); cap("One Aster 30 goes up to meet it."); cut(atLaunch(q)); }
      if (q && !q.done) {
        if (!q.w1 && q.t > 1.5) { q.w1 = 1; cut(lookBack(q)); }
        if (!q.w2 && q.w1 && q.p.distanceTo(t.p) / (q.v + 900) < 0.6) { q.w2 = 1; cut(meetUp(q, t, side(t.az)), 0.35); cap("They meet at almost 2 km a second."); }
      }
      if (q?.done) { q.done += dt; if (q.hit && !r.said) { r.said = 1; cap("Intercept. " + kitOf(s).abmT); } if (q.done > 4.2) return finish(); }
      if (r.t > 30) finish();
    };
    after(() => {});
  }

  // ---------------------------------------------------------------- guided shells
  // DART: the radar beam from the gun leads the shell to the target
  function guided() {
    const s = begin("dart", {}), K = kitOf(s); let sg = sunSide(), gs = facing(mounts(s, K.aa || K.main), sg).slice(0, 1); const g = gs[0]; if (Math.abs(g.at.z) > 2) sg = Math.sign(g.at.z);
    const az = sg * (g.at.x < s.L * 0.4 ? 1.75 : g.at.x > s.L * 0.6 ? 1.05 : 1.4), t = (run.tg = target("threat", s, az, 4700, { weave: 1 })); let hero = null;
    t.need = 3; g.n = 0; g.cycle = 0.1;
    cap("A missile weaves on its way in, so that a normal shell would miss."); cut(behindTarget(t));
    run.step = (dt) => {
      const r = run, d = Math.hypot(t.p.x - s.cx, t.p.z - s.cz);
      if (r.t > 2.2 && !r.a) { r.a = 1; cut(onGun(g, t.az)); cap(`The ${GUN[76].n} fires DART, a thin guided shell.`); }
      const n = shells.length;
      engage(g, t, dt, !(r.t > 3.3 && d < 3900));
      if (!hero && shells.length > n) { hero = shells.at(-1); hero.o = mk("dart"); r.f = 0.001; }
      if (r.f) r.f += dt;
      if (hero && r.f > 0.55 && !r.b && hero.t < 5) { r.b = 1; let q = null; cap("A radar beam from the gun leads it. Small fins do the steering."); cut((dt) => { const e = V().copy(hero.v).normalize(); q = q ? q.lerp(e, ease(dt, 6)).normalize() : e; const x = side(q).normalize(); if (hero.t < 5.8 && shells.includes(hero)) r.last = hero.p.clone(); const p = r.last || hero.p; return { p: p.clone().addScaledVector(q, -2.6).addScaledVector(x, 0.9).add(V(0, 0.55, 0)), t: p.clone().addScaledVector(q, 9), f: 50 }; }, 0.3); }
      if (r.b && !r.c && (!shells.includes(hero) || hero.p.distanceTo(t.p) < 330)) { r.c = 1; cut(meet(t), 0.4); }
      if (!t.alive) { r.e = (r.e || 0) + dt; if (!r.d) { r.d = 1; cap("Stopped. In tests, 8 of 10 went off beside a target 5 km away."); } if (r.e > 3.4) return finish(); }
      if (r.t > 30) finish();
    };
    after(() => {});
  }
  // Vulcano: a long high arc onto a point far away
  function vulcano() {
    const s = begin("vul", {}), K = kitOf(s), g = mounts(s, K.main)[0], az = sunSide() * 0.85, t = (run.tg = target("hulk", s, az, 6200)), TT = 11; let q = null, q0 = null;
    const up = t.az.clone().multiplyScalar(Math.cos(0.8)).setY(Math.sin(0.8));
    aimAt(g, up); cap("The 127 mm gun points high for a long shot."); cut(onGun(g, t.az));
    run.step = (dt) => {
      const r = run; aimAt(g, up);
      if (!q && ((g.on && r.t > 1.5) || r.t > 4)) {
        const n = shells.length; shoot(g, up, null, 0); shells.length = n;
        q = { o: mk("vulc"), p: tipAt(g), t: 0, d: up.clone() }; props.push(q.o); q0 = q.p.clone(); r.q = q;
        for (let i = 0; i < 4; i++) { const w = V(zz(1), zz(1), zz(1)).multiplyScalar(14); bits.push({ o: mk("petal"), p: q.p.clone().addScaledVector(up, 6), v: up.clone().multiplyScalar(130).add(w), w: V(9, 0, 7), t: 0 }); }
        cap("A sleeve falls away and a thin shell with fins flies on.");
      }
      if (!q || q.done) { if (q?.done) { q.done += dt; if (q.done > 5) finish(); } return; }
      q.t += dt;
      const k = cl(q.t / TT), H = 2300, at = (k) => V().lerpVectors(q0, t.p, k).add(V(0, 4 * H * k * (1 - k) * (1 + 0.35 * (k - 0.5)), 0)), p = at(k), e = at(Math.min(1, k + 0.002)).sub(at(k - 0.002)).normalize();
      q.p.copy(p); q.d.copy(e); q.o.position.copy(p); along(q.o, e); q.o.rotateY(q.t * 1.5);
      if (k < 0.5) glow.put(p.clone().addScaledVector(e, -0.5), p, 0.05, ORG, 0.5);
      if (q.t > 0.45 && !r.a) { r.a = 1; cut(() => { const x = side(q.d).setY(0).normalize(); return { p: q.p.clone().addScaledVector(q.d, -3.2).addScaledVector(x, 1.5).add(V(0, 0.9, 0)), t: q.p.clone().addScaledVector(q.d, 6), f: 50 }; }); }
      if (q.t > 4.6 && !r.b) { r.b = 1; cap("Satellites tell it where it is. A real one flies more than 80 km, here it is 6."); }
      if (q.t > TT - 2.1 && !r.c) { r.c = 1; cap("Then it dives almost straight onto its target."); cut(nearTarget(t, 2.6)); }
      if (k >= 1) { q.done = 1e-6; F.scene.remove(q.o); boom(t.p.clone(), V(0, 6, 0), 1.25); t.burn = 1; t.hp = 9; cap("Hit, from a ship that is far over the horizon."); }
    };
    after(() => {});
  }

  // ---------------------------------------------------------------- submarine hunt from the air
  // a torpedo falls on a small parachute until it is in the water
  function dropFish(p, v, t) {
    const f = { o: mk("mu90"), c: mk("chute"), p: p.clone(), d: v.clone().setY(-2).normalize(), u: v.clone(), v: 14, t: 0, tg: t, top: 25.7, hit: 5, fall: 1, k: 0 };
    props.push(f.c); return f;
  }
  function stepFall(f, dt) {
    f.k += dt; const o = ss(0.25, 0.8, f.k), top = mix(60, 21, o);
    f.u.x *= Math.exp(-dt * 1.5 * o); f.u.z *= Math.exp(-dt * 1.5 * o); f.u.y = Math.max(-top, f.u.y - 9.8 * dt);
    f.p.addScaledVector(f.u, dt); turn(f.d, V().copy(f.u).normalize(), dt * 1.8);
    f.o.position.copy(f.p); along(f.o, f.d); f.c.position.copy(f.p); f.c.quaternion.setFromUnitVectors(UP, V().copy(f.d).negate()); f.c.scale.set(0.2 + 0.8 * o, 1, 0.2 + 0.8 * o);
    if (f.p.y < sea(f.p) + 0.3) { f.fall = 0; f.t = f.wet = 0.001; F.scene.remove(f.c); splash(f.p, 1.9); f.v = 12; f.o.position.copy(f.p); fishes.push(f); bang(900, 90, 0.8, 0.8, f.p); return true; }
  }
  const fallCam = (f, sg) => { const c = f.p.clone(); return () => ({ p: V(c.x + 17, Math.max(5, f.p.y * 0.55 + 3), c.z + 21 * sg), t: f.p.clone().add(V(0, 0.8, 0)), f: 44 }); };
  async function heliHunt() {
    const s = begin("heli", {}), i0 = F.st.view, pad = s.pad, idx = (s.pads ??= F.places(s.id)).indexOf(pad), sg = sunSide(), mine = run, kind = pad[0];
    run.step = () => {};
    let h; try { h = await F.air(kind, s); } catch { F.toast("The helicopter could not be loaded."); if (run === mine) finish(); return; }
    if (run !== mine || F.st.view !== i0) return h.removeFromParent();
    F.hide(s, (a, o) => o === idx); undo.push(() => { F.hide(s, null); h.removeFromParent(); F.snd.heli?.(0); });
    const base = V(pad[1], pad[3], -pad[2]), a0 = pad[4] || 0, P = h.userData.P, nm = kind === "sh101" ? "AW101" : "SH-90", az = sg * 1.15, t = (run.tg = target("usub", s, az, 620)); let f = null, spin = 0;
    const dirw = t.az.clone(), D = t.p.clone().setY(34).addScaledVector(dirw, -125); t.ghost = 1;
    cap(`The ${nm} takes off with a torpedo under its side.`);
    cut(() => ({ p: wpos(s, [base.x - 26, base.y + 9, 25 * sg]), t: h.position.clone().add(V(0, 2.5, 0)), f: 46 }));
    const world = (p, yaw, pit, rol) => { h.position.copy(p); h.quaternion.setFromEuler(new T.Euler(rol, yaw, pit, "YZX")); };
    const q0 = new T.Quaternion(), yawT = Math.atan2(-dirw.z, dirw.x);
    run.step = (dt) => {
      const r = run, k = r.t; spin = Math.min(1, spin + dt * 0.7);
      P.Rotor_Main?.rotateY(dt * (6 + 18 * spin)); P.Rotor_Tail?.rotateZ(dt * 40 * spin);
      F.snd.heli?.(cl(150 / (30 + far(h.position))));
      if (k < 6) {
        const u = ss(1.4, 6, k), p = base.clone().add(V(0, 17 * u + 0.05, 0)); p.z += sg * 9 * ss(3, 6, k);
        const w = wpos(s, p); h.position.copy(w); h.quaternion.copy(s.root.getWorldQuaternion(q0)).slerp(new T.Quaternion().setFromEuler(new T.Euler(0, a0, 0)), ss(1.2, 2, k)); if (k < 1.4) h.quaternion.multiply(new T.Quaternion().setFromAxisAngle(UP, a0));
        return;
      }
      if (!r.b) { r.b = 1; r.t0 = k; cap("Sonar buoys and the ship’s sonar have found a submarine."); cut(() => { const e = V().copy(dirw), x = side(e); return { p: h.position.clone().addScaledVector(e, -21).addScaledVector(x, 10 * sg).add(V(0, 5, 0)), t: h.position.clone().addScaledVector(e, 12).add(V(0, -1, 0)), f: 50 }; }); }
      const j = k - r.t0, drop = 3.2, x = j < drop ? -(drop - j) * 34 : (j - drop) * 30, p = D.clone().addScaledVector(dirw, x); if (j > drop) { p.y += Math.min(30, (j - drop) * 4); p.addScaledVector(side(dirw), sg * 4 * (j - drop) ** 1.5); }
      world(p, yawT - (j > drop ? sg * Math.min(0.9, (j - drop) * 0.3) : 0), -0.09, j > drop ? sg * 0.25 : 0);
      if (!f && j > drop) { f = dropFish(p.clone().add(V(0, 0.4, 0)).addScaledVector(side(dirw), sg * 1.3), dirw.clone().multiplyScalar(30), t); r.f = f; r.end = "Hit. The submarine never came near the ship."; cap("The MU90 falls on a small parachute."); cut(fallCam(f, sg)); bang(900, 200, 0.3, 0.5, p); }
      if (f?.fall) { stepFall(f, dt); if (!f.fall) { t.ghost = 0; cap("It drops the parachute as it hits the water."); } }
      if (f && !f.fall && hunt(r, f, t, sg, dt)) return;
      if (r.t > 60) finish();
    };
    after(() => {});
  }
  function milas() {
    const s = begin("milas", {}), sg = sunSide(), t = (run.tg = target("usub", s, sg * 1.35, 2600)), over = { p: t.p.clone().setY(70), v: V(), az: t.az, alive: 1 }; let q = null, f = null; t.ghost = 1;
    cap("Milas carries a light torpedo to a submarine far away."); cut(shipWide(s, sg * 1.3));
    run.step = (dt) => {
      const r = run;
      if (!q && r.t > 0.9) { q = launchMissile(s, "Milas", over, { side: sg, lead: 1, az: V(0, 0, sg) }); q.w2 = 1; cut(atLaunch(q)); cap("Two boosters throw it out of its box."); }
      if (q && !q.done) watch(q, r);
      if (q?.done && !f) { f = dropFish(q.p, q.d.clone().multiplyScalar(75), t); r.f = f; r.end = "Hit, more than 35 km away in a real shot."; cap("Above the submarine it lets the torpedo go."); cut(fallCam(f, sg)); }
      if (f?.fall) { stepFall(f, dt); if (!f.fall) t.ghost = 0; }
      if (f && !f.fall && hunt(r, f, t, sg, dt)) return;
      if (r.t > 70) finish();
    };
    after(() => {});
  }

  // ---------------------------------------------------------------- F-35B: up the ramp, one bomb, straight down
  async function strike() {
    const s = begin("strike", {}), mine = run, i = F.jets[s.id], sg = sunSide();
    run.step = () => {};
    let j; try { j = await F.air("f35b", s); } catch { F.toast("The jet could not be loaded."); if (run === mine) finish(); return; }
    if (run !== mine) return j.removeFromParent();
    F.hide(s, (a) => a[2] > -1.5); undo.push(() => { F.hide(s, null); j.removeFromParent(); });
    const gear = j.userData.P.Gear, acc = 6.6, T1 = Math.sqrt((2 * (i.x1 - i.x0)) / acc), v1 = acc * T1, ramp = (x) => i.z + (x > i.xr ? (0.2126 * (x - i.xr) ** 2) / (2 * (i.x1 - i.xr)) : 0), Q = new T.Quaternion();
    const pose = (x, y, z, yaw = 0, pit = 0, rol = 0) => { j.position.copy(wpos(s, [x, y, z])); j.quaternion.copy(s.root.getWorldQuaternion(Q)).multiply(new T.Quaternion().setFromEuler(new T.Euler(rol, yaw, pit, "YZX"))); };
    const burn = (k, d) => { const n = V(-6.9, 1.6, 0).applyQuaternion(j.quaternion).add(j.position); glow.put(n.clone().addScaledVector(d, -7 * k), n, 0.42, ORG, 0.9 * k); glow.put(n.clone().addScaledVector(d, -2.6 * k), n, 0.3, HOT, 1.1 * k); return n; };
    const t = (run.tg = target("hulk", s, sg * 0.5, 7000)); let b = null; t.ghost = 1;
    cap("An F-35B runs up the ski jump with a 1,000 pound bomb inside."); let p1 = null;
    const far = F.phone() ? 1.45 : 1; let low = 0;
    cut((dt) => { low += ((run.t + 1.6 > T1 + 0.2 ? 1 : 0) - low) * ease(dt, 1.6); const c = j.position; return { p: c.clone().add(V(17 * far, mix(5.5, -1.5, low) * far, -18 * far)), t: c.clone().add(V(1, 1.6, 0)), f: 44 }; });
    run.step = (dt) => {
      const r = run, k = r.t + 1.6;
      if (k < T1 + 3.7) {
        let x, y, pit = 0; const h = k;
        if (h < T1) { x = i.x0 + (acc * h * h) / 2; y = ramp(x); if (x > i.xr) pit = Math.atan((0.2126 * (x - i.xr)) / (i.x1 - i.xr)); }
        else { const u = h - T1; x = i.x1 + v1 * u + 2.6 * u * u; y = ramp(i.x1) + v1 * 0.2126 * u * (1 - 0.32 * ss(0, 3, u)) + Math.max(0, u - 1.6) ** 2 * 0.8; pit = mix(Math.atan(0.2126), 0.14, ss(0, 2.5, u)); FRP.gear(gear, 1 - ss(0.9, 3.1, u)); }
        pose(x, y, -i.y, 0, pit); const d = V(1, 0, 0).applyQuaternion(j.quaternion), n = burn(1, d); light(n, 500);
        if (h < T1 && !calm) for (let c = dt * 40; c > Math.random(); c--) puff(n.clone().addScaledVector(d, -3), d.clone().multiplyScalar(-16).add(V(0, rn(0, 3), zz(4))), { life: 1.3, size: 0.7, grow: 3, op: 0.09, shade: 0.9, drag: 1.6, rise: 1 });
        if (!r.s) { r.s = 1; F.snd.burst(900, 120, 7, 1.1); }
        return;
      }
      if (!r.b) { r.b = 1; r.t0 = r.t; gear && (gear.visible = false); p1 = t.p.clone().setY(600).addScaledVector(t.az, -2250); cap("Far from the ship, it opens its bay over an old hulk."); cut(() => { const e = t.az, x = side(e), c = j.position.clone(); const z = far > 1 ? 1.5 : 1.25; if (b) c.lerp(b.p, 0.3); return { p: j.position.clone().addScaledVector(e, 3.5 * z).addScaledVector(x, 8 * z * sg).add(V(0, -9.5 * z, 0)), t: c.add(V(0, 0.6, 0)), f: 46 }; }); F.snd.burst(500, 200, 6, 0.8); }
      const u = r.t - r.t0;
      if (!r.land) {
        const e = t.az, bank = u > 3 ? ss(3, 4.5, u) : 0; j.position.copy(p1).addScaledVector(e, 230 * u).addScaledVector(side(e), -sg * 40 * bank * Math.max(0, u - 3)).add(V(0, 18 * Math.max(0, u - 3), 0));
        j.quaternion.setFromEuler(new T.Euler(-sg * 0.9 * bank, Math.atan2(-e.z, e.x) , 0.03, "YZX")); burn(0.35, e);
        if (!r.bay) { r.bay = FRP.bay(j, sg); undo.push(() => r.bay.close()); r.held = mk("jdam"); props.push(r.held); }
        j.updateMatrixWorld(true); r.bay.open(ss(0.3, 1.2, u) * (1 - ss(3.1, 3.9, u))); const seat = r.bay.seat().applyMatrix4(j.matrixWorld); r.held.visible = !b && u > 0.3; r.held.position.copy(seat); along(r.held, V(1, 0, 0).applyQuaternion(j.quaternion));
        if (!b && u > 2) { b = { o: mk("jdam"), p: seat.clone(), t: -dt }; b.p0 = b.p.clone(); b.h = Math.hypot(t.p.x - b.p.x, t.p.z - b.p.z) / 229; props.push(b.o); t.ghost = 0; }
        if (b && !b.done) {
          b.t += dt; const c = cl(b.t / b.h), pr = b.p.clone(); b.p.set(mix(b.p0.x, t.p.x, c), mix(b.p0.y, t.p.y, c * c * (0.55 + 0.45 * c)), mix(b.p0.z, t.p.z, c)); const d = b.p.clone().sub(pr); if (d.lengthSq() > 1e-6) { d.normalize(); b.d = b.d ? b.d.lerp(d, ease(dt, 5)).normalize() : d; along(b.o, b.d); } b.o.position.copy(b.p);
          if (b.t > 0.8 && !r.c) { r.c = 1; cap("Satellite guidance steers the bomb with its tail fins."); cut(() => { const x = side(t.az); return { p: b.p.clone().addScaledVector(b.d, -7).addScaledVector(x, 3 * sg).add(V(0, 2.2, 0)), t: b.p.clone().addScaledVector(b.d, 12), f: 50 }; }); }
          if (b.h - b.t < 1.9 && !r.d) { r.d = 1; cut(nearTarget(t, 2.9), 0.6); }
          if (c >= 1) { b.done = 1e-6; F.scene.remove(b.o); boom(t.p.clone(), V(0, 9, 0), 2.4); column(V(t.p.x + 6, 0, t.p.z), 0.9); t.burn = 1; cap("Hit."); }
        }
        if (b?.done) { b.done += dt; if (b.done > 4) { r.land = r.t; t.ghost = 1; gear && ((gear.visible = true), FRP.gear(gear, 1)); cap("Back at the ship it needs no runway. It hovers and comes straight down."); cut(() => ({ p: wpos(s, [i.lx + 44, i.z + 11, -i.ly - 47]), t: j.position.clone().add(V(0, 0, 0)), f: 34 })); F.snd.burst(700, 160, 9, 1); } }
        return;
      }
      const l = r.t - r.land, y = i.z + 15 * (1 - ss(0.8, 7.2, l) * 0.93) * (l < 7.2 ? 1 : 0) , side0 = -(s.d.B / 2 + 9), z = mix(side0, -i.ly, ss(0, 3, l)), yy = l < 7.2 ? y : mix(i.z + 1.05, i.z, ss(7.2, 7.9, l));
      pose(i.lx, yy + (l < 7.5 ? Math.sin(l * 1.7) * 0.1 : 0), z, 0, 0.05 * (1 - ss(7.2, 7.9, l)), 0.05 * Math.sin(ss(0, 3, l) * 6.28));
      if (l < 8 && !calm) for (let c = dt * 60 * ss(i.z + 13, i.z + 3, yy); c > Math.random(); c--) { const a = rn(0, 6.28); puff(wpos(s, [i.lx + Math.cos(a) * 2, i.z + 0.4, z + Math.sin(a) * 2]), V(Math.cos(a) * 15, 0.6, Math.sin(a) * 15), { life: 1, size: 0.6, grow: 2.6, op: 0.08, shade: 1.1, drag: 1.8 }); }
      if (l > 10.5) finish();
    };
    // dragging to look around: the view still travels with the jet
    const fly = run.step; run.step = (dt) => { const o = j.position.clone(); fly(dt); if (run === mine && !dir && shot && opt.follow) { o.subVectors(j.position, o); F.cam.position.add(o); F.ctl.target.add(o); } };
    after(() => {});
  }

  // ---------------------------------------------------------------- the task group defends itself
  function raid() {
    const list = F.fl()?.list || []; if (!list.length) return;
    F.stopOp(true); F.mode(null);
    const E = new T.Euler(), all = list.map((e) => ({ e, id: e.h.id, n: e.h.n, d: e.h.d, L: e.h.d.L, B: e.h.d.B, cx: e.x, cz: e.z, P: {}, root: { matrixWorld: new T.Matrix4() }, own: { ...F.fl().own, uInv: { value: new T.Matrix4() } }, aa: AA[e.h.id], got: 0, used: 0 }));
    const place = () => all.forEach((s) => { s.cx = s.e.x; s.cz = s.e.z; s.root.matrixWorld.makeRotationFromEuler(E.set(0, 0, s.e.rz)).setPosition(s.e.x, s.e.y, s.e.z).multiply(new T.Matrix4().makeTranslation(-s.L / 2, 0, 0)); s.own.uInv.value.copy(s.root.matrixWorld).invert(); });
    place();
    const sam = all.filter((s) => s.aa?.m), gun = all.filter((s) => s.aa?.g); if (!sam.length && !gun.length) { F.toast("No ship in this group can shoot at missiles."); return; }
    sam.sort((a, b) => (b.aa.m === "Aster 30") - (a.aa.m === "Aster 30"));
    W.on = 1; document.body.classList.add("fwon"); grp = all; ship = { cx: 0, cz: 0, L: 200, root: all[0].root, own: all[0].own, P: {}, d: {} }; run = { k: "raid", t: 0 }; shot = null; dir = opt.follow ? { p: V(), t: V() } : null; auto = 1; F.puffs.p.length = 0;
    $("#panel").classList.remove("open"); F.reframe(); F.retag();
    const sg = sunSide(), az0 = sg * 1.2, flag = all[0], R = Math.max(...all.map((s) => Math.hypot(s.cx, s.cz) + s.L / 2));
    // kind, bearing from the middle of the attack, seconds, aimed at, last: only guns may stop it
    const plan = sam.length ? [["threat", -0.28, 0], ["threat", 0.3, 0.6], ["drone", -0.12, 9], ["drone", 0.2, 10.2], ["threat", 0.1, 18.5], ["threat", -0.35, 27, gun.length ? 1 : 0]] : [["drone", -0.2, 0, 1], ["drone", 0.25, 5, 1], ["threat", 0, 12, 1]];
    const total = plan.length, name = (s) => s.n;
    const wide = (d = 1) => () => { const a = V(Math.cos(az0), 0, Math.sin(az0)), x = side(a); return { p: a.clone().multiplyScalar(-(R + 190) * d).addScaledVector(x, 120).add(V(0, 120 * d, 0)), t: a.clone().multiplyScalar(R * 0.9 + 200).add(V(0, 40, 0)), f: 50 }; };
    cap(sam.length ? `${plan.filter((p) => p[0] === "threat").length} missiles and ${plan.filter((p) => p[0] === "drone").length} drones attack the group. ${sam.length} ship${sam.length > 1 ? "s" : ""} can answer with missiles.` : "Two drones and a missile attack. This group has only guns to answer.");
    cut(wide());
    const jobs = []; let gi = 0;
    const pick = (L) => { const s = L.reduce((a, b) => (b.used < a.used ? b : a)); s.used++; return s; };
    const near = (L, t) => { const s = L.reduce((a, b) => (Math.hypot(b.cx - t.p.x, b.cz - t.p.z) + b.used * 260 < Math.hypot(a.cx - t.p.x, a.cz - t.p.z) + a.used * 260 ? b : a)); s.used++; return s; };
    run.step = (dt) => {
      const r = run; place();
      while (jobs.length < plan.length && r.t > plan[jobs.length][2] + 1.2) {
        const [kind, da, , last] = plan[jobs.length], i = jobs.length, D = last ? pick(gun) : flag, t = target(kind, D, az0 + da, kind === "threat" ? (last ? 3000 : 5200) + R : (last ? 2300 : 3700) + R, { alt: 130 });
        jobs.push({ t, i, last, D, w: last ? 0 : 1.6 + (i === 1 ? 0.5 : 0), t0: r.t });
        if (i === 4) { cap("Another one, on a new course."); cut(behindTarget(t)); }
        if (last) { cap(sam.length ? `One slips through. Now it is up to the guns of ${name(D)}.` : `${name(D)} takes the ${kind === "drone" ? "drone" : "missile"} with its 76 mm gun.`); cut(behindTarget(t)); }
      }
      for (const J of jobs) {
        const { t, D } = J;
        if (!J.last && !J.q && r.t - J.t0 > J.w) {
          const s = J.i < 2 || J.i > 3 ? pick(sam) : near(sam, t), c = s.aa.c[s.used % s.aa.c.length], q = (J.q = launchMissile(s, s.aa.m, t, { cell: [c[0] + zz(1.5), c[1], c[2] + zz(1.2)], az: t.az })); J.s = s; q.lead = 0;
          if (J.i === 0) { cap(`${name(s)} fires ${/^Air/.test(s.aa.m) ? "a missile" : s.aa.m} at the first.`); cut(atLaunch(q)); r.see = J; }
          if (J.i === 1) J.say = `${name(s)} takes the second.`;
          if (J.i === 2) { cap("The drones are slower. Two ships share them."); cut(wide(0.8)); }
          if (J.i === 3) { r.see = J; J.z = 1; }
          if (J.i > 3) { cap(`${name(s)} answers.`); cut(atLaunch(q)); r.see = J; }
        }
        if (J.i === 1 && J.q && jobs[0].t.alive === 0 && !J.q.done && r.see === jobs[0]) { r.see = J; cap(J.say); J.q.w1 = 1; cut(chase(J.q)); }
        if (J.last && t.alive) {
          const d = Math.hypot(t.p.x - D.cx, t.p.z - D.cz), G = GUN[76];
          if (d < 2300 && !J.a) { J.a = 1; const pos = D.aa.g.reduce((a, b) => (wpos(D, b).distanceTo(t.p) < wpos(D, a).distanceTo(t.p) ? b : a)); J.g = pos; const c = shipWide(D, Math.atan2(t.az.z, t.az.x)); cut(c); if (D.aa.dart) cap("Guided DART shells steer after it."); }
          if (J.a && d < 2050) { J.c = (J.c || 0) - dt; while (J.c <= 0) { J.c += 60 / G.rpm; const p = wpos(D, J.g), v = solve(p, t, 1150).d; p.addScaledVector(v, 5); shells.push({ G, p: p.clone(), v: v.clone().multiplyScalar(1150), t: 0, tg: t, dart: D.aa.dart }); glow.flash(p, 1.5, [9, 6, 3], 0.08); light(p, 2400); for (let n = 0; n < 9; n++) puff(p, v.clone().multiplyScalar(rn(4, 30)).add(V(zz(3), zz(3), zz(3))), { life: rn(1, 2.6), size: 0.35, grow: 2.1, op: 0.4, heat: n < 3 ? 1 : 0, cool: 9, drag: 4 }); bang(1500, 60, 0.7, 1.3, p); } }
          if (J.a && d < 1250 && !J.b) { J.b = 1; cut(nearTarget(t, 1.1)); }
        }
        if (!t.alive && !J.done) { J.done = 1; (J.s || D).got++; r.last = r.t; }
      }
      const S = r.see; if (S?.q && !S.q.done && !(S.z && S.q.t < 1.4)) watch(S.q, r);
      const down = jobs.filter((J) => J.done).length;
      if (down === total) { r.e = (r.e || 0) + dt; if (r.e > 1.3 && !r.fin) { r.fin = 1; const by = all.filter((s) => s.got).map((s) => `${name(s)} ${s.got}`); cap(`All ${total} stopped: ${by.join(", ")}. We chose this result. A real attack can get through.`); cut(wide(1.1)); } if (r.e > 8) return finish(); }
      if (r.t > 80) finish();
    };
    F.ui();
  }
  W.group = (list) => {
    if (!F || !list?.length) return null;
    const ok = list.some((e) => AA[e.h.id]), tog = (n, on, f) => el("button", { type: "button", textContent: n, className: "sw", on: () => { f(); F.ui(); }, attr: { "aria-pressed": on } });
    return el("section", { className: "fw" }, el("div", { className: "acts" }, W.on ? el("button", { type: "button", className: "go", textContent: "Stop", on: () => { W.stop(); F.goTo(F.seaGoal()); F.ui(); } }) : el("button", { type: "button", className: "go", textContent: "Defend the group", disabled: !ok, on: raid })),
      el("p", { className: "dim", textContent: ok ? "Missiles and drones come in from one side. The ships share them out, longest reach first and guns last." : "No ship in this group can shoot at missiles. Add a frigate or a destroyer." }),
      ok ? el("div", { className: "acts tg" }, tog("Follow the shot", opt.follow, () => { opt.follow = !opt.follow; if (!opt.follow) W.free(); }), tog("Slow motion", opt.slow, () => (opt.slow = !opt.slow)), tog("Sound", F.snd.on, () => (F.snd.on ? F.snd.stop() : F.snd.start()))) : null);
  };

  // ---------------------------------------------------------------- how far the weapons go, on the map of ports
  const RCOL = ["#ff9d5c", "#7fd4e6", "#ffe08a", "#a5dc8c", "#c9adff"];
  W.map = (u, ships, st) => {
    const svg = u.querySelector("svg.map"), box = u.querySelector(".side"); if (!svg || !box) return;
    svg.querySelector(".rch")?.remove(); box.querySelector(".fwr")?.remove();
    const seen = new Set(), L = ships.filter((h) => h.port === st.port && REACH[h.id] && !seen.has(h.id) && seen.add(h.id)).sort((a, b) => REACH[b.id][0][1] - REACH[a.id][0][1]);
    if (!L.length) return;
    const on = L.find((h) => h.id === W.rid) || L[0], pt = svg.querySelector(`.pt[data-p="${st.port}"]`), [x, y] = pt.getAttribute("transform").match(/[\d.]+/g).map(Number);
    // the map is flat: 75.2 units for a degree east, 0.893 for a km north
    const lat = 37.22 + (1038.7 - y) / 99.27, kx = 75.2 / (111.32 * Math.cos((lat * Math.PI) / 180)), ky = 0.893, N = "http://www.w3.org/2000/svg", mk = (t, a, tx) => { const e = document.createElementNS(N, t); for (const k in a) e.setAttribute(k, a[k]); if (tx) e.textContent = tx; return e; };
    const g = mk("g", { class: "rch" }), labs = [];
    REACH[on.id].forEach(([n, km], i) => { g.append(mk("ellipse", { cx: x, cy: y, rx: km * kx, ry: km * ky, stroke: RCOL[i], fill: RCOL[i] })); if (km < 45) return; const top = km > 200 && y - km * ky > 26; labs.push(mk("text", { x: Math.min(860, Math.max(140, x)), y: top ? y - km * ky + 7 : y + km * ky + 7, fill: RCOL[i] }, `${n.split(",")[0]} ${km} km`)); });
    g.append(...labs); svg.insertBefore(g, svg.querySelector(".rm"));
    box.children[0].after(el("section", { className: "fwr" }, el("h3", { textContent: "How far can they shoot?" }),
      el("div", { className: "parts" }, L.map((h) => el("button", { type: "button", textContent: h.n, on: () => { W.rid = h.id; W.map(u, ships, st); }, attr: { "aria-pressed": h === on } }))),
      el("ul", {}, REACH[on.id].map(([n, km], i) => { const d = el("i"); d.style.color = RCOL[i]; return el("li", {}, d, el("span", { textContent: n }), el("b", { textContent: km + " km" })); })),
      el("p", { className: "dim", textContent: "Published figures, rounded, measured from the port. At sea the circle moves with the ship, and someone still has to find the target first." })));
  };

  // ---------------------------------------------------------------- aim a gun yourself
  let hud, keys = new Set();
  function takeGun() {
    const s = begin("man", {}), K = kitOf(s), g = mounts(s, K.aa || K.main || K.small)[0]; dir = null; shot = null;
    gunner = { g, yaw: -(g.base), pit: 0.04, fire: 0, zoom: 1, sc: 0, seen: 0, next: 1.2, total: 6 };
    g.manual = 1; g.n = 0; g.cycle = 0; F.ctl.enabled = false; F.aim.dx = F.aim.dy = 0; keys.clear();
    cap(touch ? "Drag to aim, hold Fire. Put the cross on the ring." : "Drag to aim, hold Space to fire. Put the cross on the ring.");
    hud = el("div", { id: "fwh" },
      el("div", { id: "fwx" }), el("div", { id: "fwr" }), el("div", { id: "fwa", hidden: true }), el("div", { id: "fws", textContent: "0 of 6 stopped" }),
      el("button", { type: "button", id: "fwf", textContent: "Fire" }), el("button", { type: "button", id: "fwe", textContent: "Leave the gun", on: () => { W.stop(); F.goTo(F.goal()); F.ui(); } }));
    document.body.append(hud); document.body.classList.add("fwg");
    const f = hud.querySelector("#fwf");
    f.onpointerdown = (e) => { e.preventDefault(); f.setPointerCapture(e.pointerId); gunner.fire = 1; };
    f.onpointerup = f.onpointercancel = () => gunner && (gunner.fire = 0);
    f.oncontextmenu = (e) => e.preventDefault();
    run.step = (dt) => {
      const m = gunner, G = m.g.G;
      m.next -= dt;
      const l = m.last;
      if (l && !l.counted && !l.alive) { l.counted = 1; m.sc++; m.next = 1.6; cap(l.kind === "boat" ? "Boat stopped." : "Drone down."); }
      if (l && l.alive && l.p.distanceTo(mid(s)) < s.L * 0.5 + 45) { l.alive = 0; l.counted = 1; F.scene.remove(l.o); m.next = 1.2; cap("That one got through."); }
      if (m.next < 0 && m.seen < m.total && !tg.some((t) => t.alive)) {
        m.seen++; const boat = m.seen % 3 === 0, w = s.L * 0.5 > m.g.at.x ? Math.PI : 0, a = -(m.g.base) + rn(0.15, 0.6) * (Math.random() < 0.5 ? -1 : 1);
        const t = target(boat ? "boat" : "drone", s, a, boat ? Math.min(850, G.open) : Math.min(1500, G.open * 1.05), { alt: rn(45, 130), speed: 48 + m.seen * 5 });
        t.need = G.fuse ? (G.big > 0.8 ? 2 : 4) : 12; m.last = t;
        if (m.seen > 1) cap(boat ? "Drone boat." : "Next drone.");
      }
      hud.querySelector("#fws").textContent = `${m.sc} of ${m.total} stopped`;
      if (m.seen >= m.total && m.last?.counted && !m.end) { m.end = 1; cap(`You stopped ${m.sc} of ${m.total}.` + (m.sc === m.total ? " Nothing got through." : "")); }
      // fire
      m.g.cycle = Math.max(-0.05, (m.g.cycle || 0) - dt);
      if (m.fire || keys.has(" ")) while (m.g.cycle <= 0) { m.g.cycle += 60 / G.rpm; shoot(m.g, m.dir, null, G.fuse ? 0.0012 : 0.0028); }
    };
    after(() => {});
  }
  function gunCam(dt) {
    const m = gunner, g = m.g, k = g.G.big >= 0.5 ? 1 : 0.42, c = F.cam, z = m.zoom;
    const h = (n) => (keys.has(n) ? 1 : 0), real = Math.min(dt || 0.016, 0.05);
    m.yaw += (F.aim.dx * 0.0034 * (touch ? -1 : 1)) / z * (touch ? -1 : 1) + ((h("d") + h("ArrowRight") - h("a") - h("ArrowLeft")) * real * 0.7) / z;
    m.pit = cl(m.pit - (F.aim.dy * 0.003) / z + ((h("w") + h("ArrowUp") - h("s") - h("ArrowDown")) * real * 0.4) / z, -0.16, 1.2);
    F.aim.dx = F.aim.dy = 0;
    const p0 = piv(g), t = tg.find((t) => t.alive); let ring = null;
    if (t) {
      const s = solve(p0, t, g.G.v), ty = Math.atan2(s.d.z, s.d.x), tp = Math.asin(s.d.y), a = wrap(ty - m.yaw), b = tp - m.pit;
      ring = s.d;
      // a light pull towards the ring once the cross is close
      if (Math.hypot(a, b) < 0.07) { m.yaw += a * ease(real, touch ? 5 : 3.2); m.pit += b * ease(real, touch ? 5 : 3.2); }
    }
    m.dir = V(Math.cos(m.pit) * Math.cos(m.yaw), Math.sin(m.pit), Math.cos(m.pit) * Math.sin(m.yaw));
    aimAt(g, m.dir); g.yaw = g.want.yaw; g.el = g.want.el; stepMount(g, 0);
    const f = m.dir.clone().setY(0).normalize(), r = side(f);
    c.position.copy(p0).addScaledVector(f, -8.5 * k).addScaledVector(r, 1.5 * k).add(V(0, 3.1 * k, 0));
    c.fov = (F.phone() ? 52 : 40) / z; c.near = 0.2; c.far = 6e4; c.up.set(0, 1, 0); c.updateProjectionMatrix();
    c.lookAt(p0.clone().addScaledVector(m.dir, 900)); c.updateMatrixWorld();
    F.ctl.target.copy(c.position).addScaledVector(m.dir, 60);
    const put = (id, d) => { const e = hud?.querySelector(id); if (!e) return; e.hidden = !d; if (!d) return; const q = p0.clone().addScaledVector(d, 900).project(c); e.hidden = q.z > 1; e.style.transform = `translate(${((q.x + 1) / 2) * innerWidth}px,${((1 - q.y) / 2) * innerHeight}px)`; };
    put("#fwx", m.dir); put("#fwr", ring);
    const e = hud?.querySelector("#fwa");
    if (e) { const a = t ? wrap(Math.atan2(ring.z, ring.x) - m.yaw) : 0, v = F.view(), off = t && Math.abs(a) > ((c.fov * Math.PI) / 360) * Math.min(1, v.w / v.h) * 0.92; e.hidden = !off; if (off) { e.textContent = a > 0 ? NAME[t.kind] + " ▶" : "◀ " + NAME[t.kind]; e.style.left = a > 0 ? "" : v.x + 14 + "px"; e.style.right = a > 0 ? innerWidth - v.x - v.w + 14 + "px" : ""; e.style.top = v.y + v.h * 0.42 + "px"; } }
    return true;
  }

  // ---------------------------------------------------------------- the clock
  function clear() {
    for (const t of tg) F.scene.remove(t.o);
    for (const q of miss) if (!q.done) endMissile(q);
    for (const b of bits) F.scene.remove(b.o);
    for (const c of cans) c.o && F.scene.remove(c.o);
    for (const b of shells) b.o && F.scene.remove(b.o);
    for (const o of props) o.removeFromParent();
    props = []; fishes = [];
    tg = []; miss = []; bits = []; cans = []; clouds = []; shells = []; glow.fl = []; glow.sp = [];
  }
  function finish() { const back = opt.follow && dir; const far0 = ship && F.cam.position.distanceTo(mid(ship)) > 700; const g = grp; W.stop(1); if (back) F.goTo(g ? F.seaGoal() : F.goal(), far0 && !g); F.ui(); }
  W.stop = () => {
    if (!W.on) return;
    if (W.door) { W.door.close(); W.door = null; }
    W.on = 0; document.body.classList.remove("fwon"); run = null; dir = null; shot = null; auto = 1; rate = 1;
    if (gunner) { gunner.g.manual = 0; gunner = null; hud?.remove(); hud = null; document.body.classList.remove("fwg"); F.ctl.enabled = true; }
    for (const g of Object.values(ship?.fw || {})) { g.want = null; g.cycle = undefined; }
    clear(); marks.forEach((m) => (m.hidden = true)); F.cap(""); undo.forEach((f) => f()); undo = []; const g = grp; grp = null;
    if (g) { ship = null; F.retag(); return; }
    if (ship?.sub) { if (F.by[F.st.id] === ship && F.st.view === "ship") { const b = W.back || "up"; if (b === "peri") F.setEnv("sea"); F.setDepth(b); if (b === "deep") F.setEnv("under"); ship.dy = ship.dyT; ship.vy = 0; } }
    else if (F.st.env === "under" && F.st.view === "ship") F.setEnv("sea");
    F.retag();
  };
  W.free = () => { if (dir && !gunner) dir = null; };
  W.cam = (dt) => cam(dt);
  W.rate = (real) => { const want = opt.slow ? 0.25 : calm ? 1 : dir ? auto : 1; rate += (want - rate) * ease(Math.min(real, 0.1), 7); return W.on && !gunner ? rate : 1; };
  W.step = (dt) => {
    if (!F) return;
    const s = F.by[F.st.id];
    if (W.on && (grp ? F.st.view !== "sea" : F.st.view !== "ship" || s !== ship)) { W.stop(); }
    flashI *= Math.exp(-dt * 16); hullI *= Math.exp(-dt * 16);
    if (W.on && dt > 0) {
      const n = Math.max(1, Math.ceil(dt / 0.034)), h = dt / n;
      for (let i = 0; i < n && W.on; i++) sub(h);
      if (ship?.ppl) ship.ppl.visible = false;
    }
    if (s?.fw && F.st.view === "ship") for (const g of Object.values(s.fw)) if (!g.manual) stepMount(g, dt);
    if (s?.lids) for (const [l, t] of s.lids) { const d = l.userData, k = ss(0, 0.25, 2.6 - t) * ss(0, 0.7, t), full = s.op?.d || 0, r = Math.max(k, full); if (d.open_rotation_z) l.rotation.z = d.open_rotation_z * r; else l.rotation.x = d.open_rotation_x * r; t - dt < 0 ? s.lids.delete(l) : s.lids.set(l, t - dt); }
    glow.step(dt);
    F.U.flashI.value = flashI;
    if (s?.own) { s.own.lamp.value[4].set(hullP[0], hullP[1], hullP[2], 6); s.own.lampC.value[4].set(hullI, hullI * 0.62, hullI * 0.3); }
    glow.flush();
    tagTarget();
  };
  function sub(dt) {
    run.t += dt;
    run.step(dt);
    if (!W.on) return;
    for (const t of tg) stepTarget(t, dt);
    for (const q of miss) if (!q.done) { const n = Math.max(1, Math.ceil(dt / 0.012)); for (let i = 0; i < n && !q.done; i++) flyMissile(q, dt / n); }
    shells = shells.filter((b) => {
      b.t += dt;
      const p = b.p.clone(), G = b.G;
      if (b.dart && b.tg?.alive && b.t > 0.12) { const w = b.tg.p.clone().addScaledVector(b.tg.v, b.p.distanceTo(b.tg.p) / 1300).sub(b.p).normalize(), k = b.v.length(), d = b.v.clone().divideScalar(k); turn(d, w, dt * 0.55); b.v.copy(d.multiplyScalar(k)); } else b.v.y -= 9.8 * dt;
      b.p.addScaledVector(b.v, dt);
      const l = b.v.length();
      if (b.o) { b.o.position.copy(b.p); along(b.o, V().copy(b.v).normalize()); b.o.rotateY(b.t * 9); }
      if (b.o) glow.put(b.p.clone().addScaledVector(b.v, -0.0014), b.p.clone().addScaledVector(b.v, -0.0001), 0.022, TRC, 0.55); else glow.put(b.p.clone().addScaledVector(b.v, -Math.min(0.018, b.t) ), b.p, G.w, TRC, G.big > 0.4 ? 1.1 : 0.9);
      for (const t of tg) {
        if (!t.alive && !(t.kind === "hulk")) continue;
        // closest point of this step to the target
        const c = t.p.clone().sub(p), k = cl(c.dot(b.v) / l / (l * dt), 0, 1), q = p.clone().addScaledVector(b.v, k * dt), d = q.distanceTo(t.p), need = t.kind === "hulk" ? 13 : G.fuse || (t.kind === "boat" ? 4.4 : 3.4);
        if (d > need * (b.own && !G.fuse ? 1.5 : b.own ? 1.25 : 1) || (k >= 1 && d > need * 0.5)) continue;
        t.hp++;
        if (t.kind === "hulk") { G.big > 0.4 ? boom(q, V(0, 4, 0), 0.35 * G.big) : burst(q, 0.12); t.burn = 1; }
        else if (G.fuse) burst(q, 0.35 + 0.5 * G.big);
        else { glow.flash(q, 0.8, HOT, 0.05); for (let i = 0; i < 4; i++) glow.spark(q, V(zz(1), zz(1), zz(1)).multiplyScalar(26), 0.2, 0.05, ORG); }
        if (t.kind !== "hulk" && t.hp >= (t.need || (t.kind === "threat" ? (b.dart ? 2 : G.kill) : t.kind === "boat" ? Math.min(G.kill, 16) : Math.max(2, G.kill - 1)))) kill(t, t.kind === "threat" ? 1.1 : 0.75);
        if (b.o) F.scene.remove(b.o);
        return false;
      }
      if (b.o && b.t > 5.9) F.scene.remove(b.o);
      if (b.p.y < sea(b.p)) { if (b.o) F.scene.remove(b.o); splash(b.p, G.big > 0.4 ? 0.5 + G.big * 0.5 : 0.12); return false; }
      return b.t < 6;
    });
    bits = bits.filter((b) => {
      b.t += dt; b.v.multiplyScalar(Math.exp(-dt * 0.35)); b.v.y -= 9.8 * dt; b.p.addScaledVector(b.v, dt);
      b.o.position.copy(b.p); b.o.rotateX(b.w.x * dt); b.o.rotateZ(b.w.z * dt);
      if (b.sm && b.t < 3 && Math.random() < dt * 30) puff(b.p, V(), { life: 1.8, size: 0.25, grow: 0.9, op: 0.35, heat: 0.5, cool: 4, shade: 0.2 });
      if (b.p.y > sea(b.p) && b.t < 14) return true;
      splash(b.p, b.big ? 0.6 : 0.35); F.scene.remove(b.o); return false;
    });
    stepDecoys(dt);
    for (const f of fishes) if (!f.done) stepFish(f, dt);
  }
  // small name tag on the thing being shot at
  function tagTarget() {
    const L = W.on && F.st.ui && !W.quiet ? tg.filter((t) => t.alive && t.sink == null && !t.ghost).slice(0, 4) : [];
    while (marks.length < L.length) { const m = el("div", { className: "fwm" }, el("i"), el("span")); marks.push(m); document.body.append(m); }
    const v = F.view(), at = [];
    marks.forEach((m, i) => {
      const t = L[i]; if (!t) { m.hidden = true; return; }
      const q = t.p.clone().project(F.cam), x = ((q.x + 1) / 2) * innerWidth, y = ((1 - q.y) / 2) * innerHeight;
      m.hidden = q.z > 1 || x < v.x + 10 || x > v.x + v.w - 10 || y < v.y || y > v.y + v.h; if (m.hidden) return;
      const c = grp ? mid(t.s) : null, d = t.kind === "ballistic" ? t.p.length() : c ? Math.hypot(t.p.x - c.x, t.p.z - c.z) : Math.hypot(t.p.x - ship.cx, t.p.z - ship.cz);
      m.lastChild.textContent = `${NAME[t.kind]} · ${d > 950 ? (d / 1000).toFixed(1) + " km" : Math.round(d / 50) * 50 + " m"}`;
      m.lastChild.hidden = at.some((a) => Math.abs(a[0] - x) < 170 && Math.abs(a[1] - y) < 24); if (!m.lastChild.hidden) at.push([x, y]);
      m.firstChild.hidden = F.cam.position.distanceTo(t.p) < 120;
      m.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    });
  }

  // ---------------------------------------------------------------- panel
  const adding = {};
  function extras(s) {
    const A = kitOf(s).add; if (!A || s.extra || adding[s.id]) return;
    adding[s.id] = 1;
    Promise.all(A.map(async ([n, x, y, z, a]) => { const g = await F.air(n, s); s.root.add(g); g.position.set(x, y, z); g.rotation.set(0, a, 0); return g; }))
      .then((g) => { s.extra = g; delete adding[s.id]; if (F.by[F.st.id] === s) F.ui(); }).catch((e) => { console.error(e); delete adding[s.id]; });
  }
  W.panel = (s, e) => {
    if (!F || F.st.view !== "ship" || (F.st.env === "under" && e.g !== "sub")) return null;
    const K = KIT[e.id]; if (!K) return null;
    extras(s);
    const wait = K.add && !s.extra;
    const b = (n, f, cls = "") => el("button", { type: "button", textContent: n, className: cls, on: f, disabled: !!wait });
    const tog = (n, on, f) => el("button", { type: "button", textContent: n, className: "sw", on: () => { f(); F.ui(); }, attr: { "aria-pressed": on } });
    const main = K.main && GUN[K.main[0].k], big = main && main.big > 0.8, small = K.small || null, by = small || K.mg;
    return el("section", { className: "fw" },
      el("h3", { textContent: s.sub ? "Torpedoes" : K.t || "Guns, missiles and torpedoes" }),
      el("div", { className: "acts" },
        W.on ? el("button", { type: "button", className: "go", textContent: "Stop", on: () => { const g = gunner || dir; W.stop(); if (g) F.goTo(F.goal()); F.ui(); } }) : null,
        K.tube ? b("Torpedo at a hulk", heavy) : null,
        layers(s).length ? b("Incoming missile", demo) : null,
        K.abm ? b("Incoming ballistic missile", abm) : null,
        K.dart ? b("Guided shells at a missile", guided) : null,
        K.vul ? b("Long shot with Vulcano", vulcano) : null,
        main ? b((K.vul ? "76 mm gun" : "Main gun") + " at a drone", () => fireGuns("main", K.aa || K.main, "drone")) : null,
        main ? b((K.vul ? "127 mm gun" : "Main gun") + " at a hulk", () => fireGuns("main", K.main, "hulk")) : null,
        small ? b(GUN[small[0].k].s + " at a drone", () => fireGuns("small", K.small, "drone")) : null,
        by ? b(GUN[by[0].k].s + " at a boat", () => fireGuns("small", by, "boat")) : null,
        missiles(K).map((n) => b(n + " at a drone", () => fireMissile(n))),
        K.box ? b(K.asm + " at a hulk", () => fireMissile(K.asm)) : null,
        K.milas ? b("Milas at a submarine", milas) : null,
        K.vls?.MdCN ? b("Launch an MdCN", () => fireMissile("MdCN")) : null,
        K.mu ? b("Torpedo at a submarine", torpedo) : null,
        K.hel && s.pad ? b("Helicopter at a submarine", heliHunt) : null,
        K.jet ? b("F-35B strike", strike) : null,
        K.dec ? b("Decoys", decoysOnly) : null,
        K.main || K.small ? b("Aim the gun yourself", takeGun) : null),
      el("div", { className: "acts tg" }, tog("Follow the shot", opt.follow, () => { opt.follow = !opt.follow; if (!opt.follow) W.free(); }), tog("Slow motion", opt.slow, () => (opt.slow = !opt.slow)), tog("Sound", F.snd.on, () => (F.snd.on ? F.snd.stop() : F.snd.start()))),
      el("dl", { className: "fwl" }, K.rows.flatMap(([a, c]) => [el("dt", { textContent: a }), el("dd", { textContent: c })])),
      K.real2 ? el("p", { className: "real" }, el("b", { textContent: "In a test. " }), K.real2) : null,
      K.real ? el("p", { className: "real" }, el("b", { textContent: "In combat. " }), K.real) : null,
      K.src.length ? el("p", { className: "dim" }, "Weapon sources: ", ...K.src.flatMap((x, i) => [i ? ", " : "", el("a", { href: x[1], target: "_blank", rel: "noopener", textContent: x[0] })])) : null);
  };

  // ---------------------------------------------------------------- start
  addEventListener("keydown", (e) => {
    if (!W.on || e.metaKey || e.ctrlKey) return;
    if (e.key === "Escape") { e.stopImmediatePropagation(); const g = gunner || dir; W.stop(); if (g) F.goTo(F.goal()); F.ui(); return; }
    if (!gunner) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    if (/^( |w|a|s|d|Arrow\w+)$/.test(k)) { keys.add(k); e.preventDefault(); document.activeElement?.blur?.(); }
  }, true);
  addEventListener("keyup", (e) => keys.delete(e.key.length === 1 ? e.key.toLowerCase() : e.key));
  addEventListener("blur", () => keys.clear());
  function boot() {
    F = window.fr; T = F.T; V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z); UP = V(0, 1, 0); C = V(); dummy = new T.Quaternion();
    MAT = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: T.DoubleSide });
    glow = new Glow(); F.scene.add(glow.mesh);
    const c = $("#c");
    c.addEventListener("pointerdown", () => { if (dir && !gunner) dir = null; });
    c.addEventListener("wheel", (e) => { if (gunner) { gunner.zoom = cl(gunner.zoom * Math.exp(-e.deltaY * 0.0012), 1, 5); e.preventDefault(); } else if (dir) dir = null; }, { passive: false });
    document.head.append(el("style", { textContent: `
.fw{margin:0 0 4px}.fw h3{margin-top:4px!important}.fw .acts{margin-bottom:8px}.fw .acts .go{background:var(--on);color:#1a2230}.fw .tg button{border-color:var(--line);color:var(--ink);font-weight:500;min-height:34px;padding:4px 10px;font-size:14px}.fw .tg button[aria-pressed=true]{background:rgba(255,255,255,.18);color:var(--ink);border-color:var(--dim)}
.fw .fwl{display:block;font-size:14px;margin-bottom:10px}.fw .fwl dt{color:var(--ink);font-weight:600}.fw .fwl dd{color:var(--dim);margin:0 0 7px;line-height:1.35}.fw .real{font-size:14px;border-left:3px solid var(--on);padding-left:10px}
.fwm{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:2}.fwm i{position:absolute;left:-13px;top:-13px;width:26px;height:26px;border:1.5px solid rgba(255,190,120,.9);border-radius:3px}.fwm span{position:absolute;left:20px;top:-12px;white-space:nowrap;background:var(--pan);border-radius:4px;padding:2px 8px;font-size:13px;font-weight:500;font-variant-numeric:tabular-nums}
.bare .fwm,.scope .fwm{display:none}
.map .rch{pointer-events:none}.map .rch ellipse{stroke-width:2.2;fill-opacity:.07}.map .rch text{font-size:21px;font-weight:600;paint-order:stroke;stroke:#0c1a26;stroke-width:5px;text-anchor:middle}
.fwr{border-bottom:1px solid var(--line);margin:0 0 14px;padding:0 0 12px}.fwr .parts{margin:6px 0 10px}.fwr ul{list-style:none;margin:0 0 8px;padding:0}.fwr li{display:flex;align-items:center;gap:9px;padding:2px 0}.fwr li i{width:18px;height:0;border-top:3px solid;flex:none}.fwr li b{margin-left:auto;font-variant-numeric:tabular-nums}

#fwh{position:fixed;inset:0;pointer-events:none;z-index:3}#fwx,#fwr{position:absolute;left:0;top:0;width:0;height:0}#fwx:before,#fwx:after{content:"";position:absolute;background:#ffe196;box-shadow:0 0 3px rgba(0,0,0,.6)}#fwx:before{left:-15px;top:-.75px;width:30px;height:1.5px}#fwx:after{left:-.75px;top:-15px;width:1.5px;height:30px}#fwr:before{content:"";position:absolute;left:-15px;top:-15px;width:30px;height:30px;border:2px solid #ff9d5c;border-radius:50%;box-shadow:0 0 4px rgba(0,0,0,.6)}
#fwa{position:absolute;background:var(--on);color:#1a2230;font-weight:600;border-radius:6px;padding:6px 12px}#fws{position:absolute;left:14px;bottom:calc(20px + env(safe-area-inset-bottom));background:var(--pan);border-radius:8px;padding:8px 14px;font-weight:600;font-variant-numeric:tabular-nums}#fwf,#fwe{position:absolute;pointer-events:auto;touch-action:none;user-select:none;-webkit-user-select:none}#fwf{right:390px;bottom:calc(20px + env(safe-area-inset-bottom));width:84px;height:84px;border-radius:50%;background:rgba(190,60,30,.85);border:2px solid rgba(255,255,255,.55);font-weight:600;font-size:18px}#fwf:active{background:rgba(235,90,40,.95)}#fwe{left:170px;bottom:calc(18px + env(safe-area-inset-bottom));background:var(--pan)}
.fwon #dock,.fwon #hud{display:none}.fwon #cap{bottom:24px}.fwg #cap{bottom:118px}.fwg #c{cursor:crosshair}
@media(max-width:820px){#fws{left:10px;bottom:calc(222px + env(safe-area-inset-bottom));padding:6px 10px;font-size:14px}#fwf{right:14px;bottom:calc(222px + env(safe-area-inset-bottom))}#fwe{left:10px;bottom:calc(264px + env(safe-area-inset-bottom));font-size:14px}.fwm span{font-size:12px}.fwon #cap{bottom:226px}.fwg #cap{bottom:320px}}` }));
    W.X = { begin, finish, cut, cap, env, mk, bakes, puff, bang, far, glow, splash, column, bubbles, wpos, sea, side, sunSide, lathe, box, merge, ogive, paint, fins, opt, HOT, ORG, snd: F.snd, run: () => run, prop: (o) => props.push(o), undo: (f) => undo.push(f) };
    Object.assign(W, { heavy, torpedo, abm, guided, vulcano, heliHunt, milas, strike, raid, lead: () => { const t = gunner && tg.find((t) => t.alive); if (!t) return null; const d = solve(piv(gunner.g), t, gunner.g.G.v).d; return [Math.atan2(d.z, d.x), Math.asin(d.y)]; }, KIT, opt, demo, decoysOnly, fireGuns, fireMissile, takeGun, layers, dbg: () => ({ run, tg, miss, shells, gunner, dir, shot }) });
    F.ui(); if (F.st.view === "fleet") F.PG.year();
  }
  (function wait() { window.fr?.ready ? boot() : setTimeout(wait, 60); })();
})();

import { useState, useMemo } from "react";

// ════════════════════════════════════════════════════════════════════
//  THE MAKING OF LONDON, 1600–2024  ·  v2
//  A large city-map slider. Named neighbourhoods APPEAR as the built-up
//  area grows outward; two demographic lenses recolour them:
//   • SOCIAL CLASS — Charles Booth's 1889 seven-class poverty palette.
//   • COMMUNITY — the dominant community of each district, which SHIFTS
//     over time (Spitalfields: Huguenot → Jewish → Bengali; Brixton &
//     Notting Hill → Caribbean after 1948; Limehouse → Chinese; etc.).
//  Landmark buildings construct themselves at their real dates. Empire
//  flows land on the specific dock each colony built. The port dies in
//  the 1960s–80s while finance re-rises on the docks' own ground.
//
//  Sourcing: Booth palette per LSE Booth archive / London Museum key.
//  Dock dates & cargoes, population arc, and the ~1825–1925 "largest
//  city" window as previously cited. Community geographies are
//  well-documented but simplified; class values & indices are
//  illustrative; coastline is stylised, not survey-accurate.
// ════════════════════════════════════════════════════════════════════

const INK = "#0c1116";
const INK2 = "#111b22";
const THAMES = "#2c666b";
const THAMES_HI = "#5fb8bd";
const CRIMSON = "#b83142";
const CRIMSON_HI = "#e0566a";
const BRASS = "#d4a253";
const GOLD = "#f0c98e";
const STEEL = "#2b3a44";
const PARCH = "#ece2cd";
const MUTE = "#8aa0aa";

// ── Booth 1889 social-class palette (0 = wealthiest) ──────────────────
const BOOTH = [
  { c: "#f3d24f", tag: "Wealthy",    n: "Upper-middle & upper · wealthy" },
  { c: "#c0392b", tag: "Well-to-do", n: "Middle class · well-to-do" },
  { c: "#e79ab0", tag: "Comfortable",n: "Fairly comfortable earnings" },
  { c: "#8a6aa0", tag: "Mixed",      n: "Mixed — some comfortable, some poor" },
  { c: "#6fa8c7", tag: "Poor",       n: "Poor · 18s–21s a week" },
  { c: "#2f4b7c", tag: "Very poor",  n: "Very poor · casual · chronic want" },
  { c: "#191c22", tag: "Lowest",     n: "Lowest class · semi-criminal", b: CRIMSON },
];

// ── Community / ethnic palette ────────────────────────────────────────
const COMM = {
  court:    { c: "#d9b24c", tag: "Court & gentry",   n: "Court, aristocracy & gentry" },
  middle:   { c: "#6E9BC5", tag: "Middle class",     n: "Established middle class" },
  working:  { c: "#7E8B97", tag: "Working class",    n: "English working class" },
  huguenot: { c: "#B07AA1", tag: "Huguenot",         n: "Huguenot — French Protestant weavers" },
  irish:    { c: "#5FA86B", tag: "Irish",            n: "Irish" },
  jewish:   { c: "#4FA0B8", tag: "Jewish",           n: "Jewish — Eastern European" },
  italian:  { c: "#C77B53", tag: "Italian",          n: "Italian — 'Little Italy'" },
  chinese:  { c: "#D24B4B", tag: "Chinese",          n: "Chinese — original Chinatown" },
  sasian:   { c: "#E0913C", tag: "Bengali",          n: "South Asian — Bengali" },
  caribbean:{ c: "#e9c73d", tag: "Caribbean",        n: "Caribbean — Windrush generation" },
  artists:  { c: "#C56FA0", tag: "Artists",          n: "Artists & bohemians" },
  mixed:    { c: "#9C8FB0", tag: "Cosmopolitan",     n: "Cosmopolitan / mixed" },
  scand:    { c: "#6FB1C4", tag: "Maritime",         n: "Scandinavian & maritime" },
  finance:  { c: "#9aa7b0", tag: "Finance",          n: "New financial district" },
};

// ── Neighbourhood tiles ───────────────────────────────────────────────
//  appears = snapshot index at which it joins the built-up area
//  e = [[fromSnap, classIdx, commKey], ...] latest applicable wins
const Z = [
  // west / wealthy
  { k: "kensington", x: 150, y: 366, w: 96, h: 50, name: "Kensington",     ap: 3, e: [[3,1,"court"],[6,0,"court"]] },
  { k: "notting",    x: 152, y: 304, w: 96, h: 48, name: "Notting Hill",   ap: 6, e: [[6,3,"mixed"],[8,4,"working"],[10,3,"caribbean"]] },
  { k: "paddington", x: 256, y: 318, w: 86, h: 44, name: "Paddington",     ap: 6, e: [[6,2,"middle"]] },
  { k: "marylebone", x: 352, y: 318, w: 86, h: 44, name: "Marylebone",     ap: 4, e: [[4,1,"middle"],[6,0,"court"]] },
  { k: "mayfair",    x: 352, y: 366, w: 86, h: 44, name: "Mayfair",        ap: 3, e: [[3,0,"court"]] },
  { k: "soho",       x: 444, y: 352, w: 80, h: 42, name: "Soho",           ap: 2, e: [[2,3,"mixed"],[10,3,"chinese"]] },
  { k: "covent",     x: 474, y: 398, w: 86, h: 42, name: "Covent Gdn",     ap: 2, e: [[2,2,"mixed"],[6,2,"middle"]] },
  { k: "belgravia",  x: 348, y: 414, w: 84, h: 44, name: "Belgravia",      ap: 5, e: [[5,0,"court"]] },
  { k: "chelsea",    x: 252, y: 474, w: 96, h: 48, name: "Chelsea",        ap: 3, e: [[3,1,"court"],[7,1,"artists"]] },
  // centre / north
  { k: "bloomsbury", x: 458, y: 308, w: 92, h: 44, name: "Bloomsbury",     ap: 4, e: [[4,1,"middle"]] },
  { k: "clerkenwell",x: 548, y: 348, w: 84, h: 42, name: "Clerkenwell",    ap: 3, e: [[3,4,"working"],[6,3,"italian"]] },
  { k: "stgiles",    x: 470, y: 352, w: 72, h: 38, name: "St Giles",       ap: 2, e: [[2,6,"irish"],[7,3,"middle"]] },
  { k: "city",       x: 562, y: 380, w: 88, h: 44, name: "The City",       ap: 0, e: [[0,1,"middle"],[2,1,"finance"],[11,0,"finance"]] },
  { k: "islington",  x: 558, y: 286, w: 88, h: 42, name: "Islington",      ap: 5, e: [[5,1,"middle"],[8,3,"working"],[11,1,"court"]] },
  { k: "camden",     x: 442, y: 280, w: 82, h: 40, name: "Camden Town",    ap: 6, e: [[6,3,"irish"]] },
  { k: "westminster",x: 436, y: 422, w: 88, h: 44, name: "Westminster",    ap: 0, e: [[0,1,"court"]] },
  // north-east
  { k: "shoreditch", x: 622, y: 336, w: 80, h: 40, name: "Shoreditch",     ap: 5, e: [[5,4,"working"],[11,3,"artists"]] },
  { k: "hackney",    x: 658, y: 286, w: 88, h: 44, name: "Hackney",        ap: 7, e: [[7,4,"working"],[11,3,"mixed"]] },
  { k: "bethnal",    x: 658, y: 346, w: 86, h: 42, name: "Bethnal Green",  ap: 5, e: [[5,5,"huguenot"],[8,5,"working"]] },
  // east end
  { k: "spital",     x: 624, y: 380, w: 82, h: 40, name: "Spitalfields",   ap: 2, e: [[2,3,"huguenot"],[7,5,"jewish"],[11,4,"sasian"]] },
  { k: "whitechapel",x: 668, y: 390, w: 86, h: 42, name: "Whitechapel",    ap: 3, e: [[3,5,"working"],[7,5,"jewish"],[11,4,"sasian"]] },
  { k: "stepney",    x: 712, y: 376, w: 80, h: 40, name: "Stepney",        ap: 4, e: [[4,5,"working"],[11,4,"sasian"]] },
  { k: "limehouse",  x: 748, y: 402, w: 80, h: 40, name: "Limehouse",      ap: 5, e: [[5,5,"working"],[7,4,"chinese"]] },
  { k: "wapping",    x: 674, y: 426, w: 78, h: 38, name: "Wapping",        ap: 5, e: [[5,5,"working"]] },
  // far east / isle
  { k: "isle",       x: 818, y: 486, w: 94, h: 46, name: "Isle of Dogs",   ap: 6, e: [[6,5,"working"],[11,0,"finance"]] },
  { k: "stratford",  x: 778, y: 320, w: 88, h: 42, name: "Stratford",      ap: 8, e: [[8,4,"working"],[11,3,"mixed"]] },
  // south
  { k: "southwark",  x: 556, y: 472, w: 88, h: 42, name: "Southwark",      ap: 1, e: [[1,4,"working"],[5,5,"working"]] },
  { k: "bermondsey", x: 650, y: 472, w: 86, h: 42, name: "Bermondsey",     ap: 3, e: [[3,6,"working"],[8,5,"working"]] },
  { k: "lambeth",    x: 456, y: 488, w: 86, h: 42, name: "Lambeth",        ap: 4, e: [[4,4,"working"]] },
  { k: "vauxhall",   x: 440, y: 542, w: 82, h: 40, name: "Vauxhall",       ap: 6, e: [[6,4,"working"]] },
  { k: "rotherhithe",x: 746, y: 470, w: 84, h: 42, name: "Rotherhithe",    ap: 6, e: [[6,5,"scand"]] },
  { k: "brixton",    x: 520, y: 588, w: 86, h: 44, name: "Brixton",        ap: 8, e: [[8,3,"middle"],[10,3,"caribbean"]] },
  { k: "deptford",   x: 806, y: 562, w: 84, h: 42, name: "Deptford",       ap: 4, e: [[4,4,"working"]] },
  { k: "greenwich",  x: 896, y: 602, w: 90, h: 44, name: "Greenwich",      ap: 2, e: [[2,2,"middle"]] },
  { k: "kew",        x: 64,  y: 470, w: 74, h: 40, name: "Kew",            ap: 4, e: [[4,1,"court"]] },
];

function tileEra(z, i) {
  let cur = z.e[0];
  for (const seg of z.e) if (i >= seg[0]) cur = seg;
  return { cls: cur[1], comm: cur[2] };
}

// ── Dock markers ──────────────────────────────────────────────────────
const DOCKS = [
  { k: "london",   x: 700, y: 418, name: "London Docks",     found: 5 },
  { k: "stk",      x: 654, y: 406, name: "St Katharine",     found: 6 },
  { k: "westindia",x: 842, y: 478, name: "West India Docks", found: 5 },
  { k: "eastindia",x: 946, y: 414, name: "East India Docks", found: 5 },
  { k: "surrey",   x: 762, y: 470, name: "Surrey Docks",     found: 6 },
  { k: "royal",    x: 1096,y: 414, name: "Royal Docks",      found: 7 },
];
const DOCK_POS = Object.fromEntries(DOCKS.map((d) => [d.k, [d.x, d.y]]));
const FLOW_TARGET = { ...DOCK_POS, city: [600, 398], westend: [392, 386] };

// ── Empire flows ──────────────────────────────────────────────────────
const REGION = {
  caribbean: "#e08a3c", india: "#e3c14e", china: "#c85a4e", namerica: "#b9846b",
  timber: "#5f9e6b", australas: "#5aa6c4", africa: "#a87bb0", internal: GOLD,
};
const FLOWS = [
  { region: "namerica",  from: [30, 612],  to: "london",    label: "Virginia tobacco",        on: [3, 9] },
  { region: "caribbean", from: [520, 850], to: "westindia", label: "Caribbean sugar & rum",   on: [3, 10] },
  { region: "india",     from: [1268, 720],to: "eastindia", label: "Indian tea & textiles",   on: [4, 10] },
  { region: "india",     from: [1268, 600],to: "city",      label: "EIC tribute → the City",  on: [4, 9] },
  { region: "china",     from: [1268, 470],to: "eastindia", label: "China tea & silk",        on: [5, 9] },
  { region: "timber",    from: [150, 26],  to: "surrey",    label: "Canadian & Baltic timber",on: [6, 10] },
  { region: "australas", from: [1240, 856],to: "royal",     label: "Australasian meat & wool",on: [7, 10] },
  { region: "africa",    from: [1268, 320],to: "city",      label: "African gold & palm oil", on: [6, 10] },
  { region: "internal",  from: [600, 398], to: "westend",   label: "profit → the West End",   on: [4, 10], internal: true },
];

// ── Snapshots ─────────────────────────────────────────────────────────
const SNAPS = [
  { year:"1600", era:"A river town behind a wall", pop:200000, popText:"≈ 200,000",
    rank:"Not yet among the world's largest",
    note:"Elizabeth I charters the East India Company on the last day of the year. London is a walled City plus Westminster — barely larger than under the Romans.",
    idx:{port:16,fin:12,prim:24,admin:8}, port:14, finance:10 },
  { year:"1666", era:"Fire, and the rebuilding", pop:460000, popText:"≈ 460,000",
    rank:"Among the largest in Europe",
    note:"The Great Fire razes the medieval City. It is rebuilt in brick and stone — and around its coffeehouses the machinery of insurance and shipping finance begins to assemble.",
    idx:{port:27,fin:22,prim:34,admin:14}, port:24, finance:20 },
  { year:"1700", era:"The coffeehouse exchange", pop:575000, popText:"≈ 575,000",
    rank:"Largest in Western Europe",
    note:"The Bank of England (1694) and Lloyd's coffeehouse anchor a new financial City. Huguenot weavers settle Spitalfields; the West End begins its march for the wealthy.",
    idx:{port:40,fin:38,prim:48,admin:24}, port:38, finance:36 },
  { year:"1750", era:"Georgian sprawl westward", pop:675000, popText:"≈ 675,000",
    rank:"Largest in Europe",
    note:"Plantation and 'nabob' fortunes pour into Mayfair's new squares — wealth the Caribbean and India produced, spent on the ground the Grosvenor estate laid out.",
    idx:{port:55,fin:50,prim:60,admin:40}, port:52, finance:50 },
  { year:"1801", era:"The first million", pop:1096000, popText:"1,096,000 (first census)",
    rank:"≈ 2nd-largest in the world",
    note:"The first census confirms a metropolis of over a million. Parliament authorises the great enclosed docks; the river is too crowded to hold the empire's traffic.",
    idx:{port:70,fin:64,prim:78,admin:58}, port:70, finance:62 },
  { year:"1827", era:"The largest city on earth", pop:1500000, popText:"≈ 1,500,000",
    rank:"#1 in the world — overtakes Beijing",
    note:"West India (1802), London (1805), East India (1806) and St Katharine (1828) Docks open in a decade — each a walled fortress for a different colony's cargo.",
    idx:{port:84,fin:78,prim:92,admin:78}, port:84, finance:76 },
  { year:"1851", era:"Workshop of the world", pop:2363000, popText:"2,363,000",
    rank:"#1 in the world",
    note:"The Great Exhibition crowns London as the hub of global trade and the world's largest port. Italians settle Clerkenwell; railways stitch on the first suburbs.",
    idx:{port:92,fin:88,prim:96,admin:85}, port:92, finance:84 },
  { year:"1881", era:"Steam, refrigeration, reach", pop:4770000, popText:"≈ 4,770,000",
    rank:"#1 in the world",
    note:"The Royal Albert Dock (1880) takes the largest steamships; in 1882 the Dunedin lands the first frozen New Zealand mutton. Jewish refugees crowd into Whitechapel and Spitalfields.",
    idx:{port:96,fin:92,prim:98,admin:92}, port:96, finance:88 },
  { year:"1901", era:"Apogee of empire", pop:6506000, popText:"≈ 6,506,000",
    rank:"#1 in the world",
    note:"Capital of the largest empire in history. One Briton in five lives in London; Booth's surveyors have just mapped its poverty street by street. Whitehall governs a quarter of humanity.",
    idx:{port:98,fin:96,prim:100,admin:100}, port:98, finance:92 },
  { year:"1939", era:"Peak, and the tide turning", pop:8615245, popText:"8,615,245 — all-time peak",
    rank:"#2 — New York overtook it in 1925",
    note:"London's population peaks and the Port handles record tonnage. But New York is already the larger city, and the empire that fed the docks has begun, quietly, to recede.",
    idx:{port:90,fin:94,prim:92,admin:90}, port:94, finance:94 },
  { year:"1981", era:"The docks go silent", pop:6805000, popText:"≈ 6,805,000 (falling)",
    rank:"Out of the world top ten",
    note:"Containers don't fit the old wet docks. By 1981 every dock has closed; the port moves to Tilbury and Felixstowe. Caribbean Britons have settled Brixton and Notting Hill; the Isle of Dogs is wasteland.",
    idx:{port:38,fin:82,prim:54,admin:34}, port:30, finance:82 },
  { year:"2024", era:"The financial re-rising", pop:8945000, popText:"≈ 8,945,000 — back to record",
    rank:"A leading global city (top tier by finance)",
    note:"Canary Wharf rises from the West India Docks' own quays; Brick Lane is Bengali, Brixton Caribbean, the East End the most diverse ground in Britain. The port is gone — London's primacy is now measured in capital, not cargo.",
    idx:{port:20,fin:100,prim:72,admin:30}, port:16, finance:100 },
];

// ── Stylised geometry (viewBox 1280 × 860) ────────────────────────────
const VBW = 1280, VBH = 860;
const THAMES_PATH =
  "M 8,486 C 150,464 270,484 372,468 C 470,454 528,448 568,436 " +
  "C 626,424 672,414 722,418 C 762,448 762,536 794,582 " +
  "C 822,620 878,624 908,586 C 940,548 938,468 954,436 " +
  "C 994,424 1046,428 1094,434 C 1162,440 1232,448 1274,468";
const ISLE_PATH =
  "M 772,426 C 862,414 914,420 940,436 C 950,486 938,544 902,572 " +
  "C 868,594 828,588 806,556 C 784,522 772,468 772,426 Z";

// ── Landmark buildings (construct at their real dates) ────────────────
const LM = [
  { k:"tower",   x:646, y:430, ap:0,  end:99, g:"castle",   label:"Tower of London" },
  { k:"oldpauls",x:566, y:374, ap:0,  end:1,  g:"spire",    label:"Old St Paul's" },
  { k:"abbey",   x:452, y:444, ap:0,  end:99, g:"twin",     label:"Westminster Abbey" },
  { k:"pauls",   x:566, y:374, ap:2,  end:99, g:"dome",     label:"St Paul's" },
  { k:"bank",    x:592, y:392, ap:2,  end:99, g:"temple",   label:"Bank of England" },
  { k:"palace",  x:402, y:424, ap:6,  end:99, g:"palace",   label:"Buckingham Palace" },
  { k:"nelson",  x:470, y:404, ap:6,  end:99, g:"column",   label:"Nelson's Column" },
  { k:"crystal", x:336, y:404, ap:6,  end:6,  g:"crystal",  label:"Crystal Palace" },
  { k:"parl",    x:454, y:460, ap:7,  end:99, g:"clock",    label:"Parliament" },
  { k:"pancras", x:498, y:300, ap:7,  end:99, g:"gothic",   label:"St Pancras" },
  { k:"albert",  x:316, y:404, ap:7,  end:99, g:"hall",     label:"Albert Hall" },
  { k:"towerbr", x:652, y:438, ap:8,  end:99, g:"bridge",   label:"Tower Bridge" },
  { k:"battersea",x:392,y:506, ap:9,  end:99, g:"chimneys", label:"Battersea" },
  { k:"canada",  x:858, y:474, ap:11, end:99, g:"tower",    label:"Canary Wharf" },
  { k:"eye",     x:472, y:462, ap:11, end:99, g:"wheel",    label:"London Eye" },
  { k:"gherkin", x:600, y:386, ap:11, end:99, g:"gherkin",  label:"The Gherkin" },
  { k:"shard",   x:578, y:472, ap:11, end:99, g:"shard",    label:"The Shard" },
];

function glyph(g, col) {
  const s = (paths) => <g fill={col} stroke={INK} strokeWidth="0.6">{paths}</g>;
  switch (g) {
    case "castle":  return s(<><rect x="-9" y="-10" width="18" height="14"/><rect x="-9" y="-14" width="4" height="5"/><rect x="-2" y="-14" width="4" height="5"/><rect x="5" y="-14" width="4" height="5"/></>);
    case "spire":   return s(<><polygon points="0,-22 -4,-6 4,-6"/><rect x="-5" y="-6" width="10" height="8"/></>);
    case "dome":    return s(<><path d="M-9,2 L-9,-6 A9 9 0 0 1 9,-6 L9,2 Z"/><rect x="-1.5" y="-18" width="3" height="6"/><circle cx="0" cy="-10" r="2.4"/></>);
    case "twin":    return s(<><rect x="-9" y="-16" width="6" height="18"/><rect x="3" y="-16" width="6" height="18"/></>);
    case "temple":  return s(<><polygon points="-11,-7 0,-13 11,-7"/><rect x="-10" y="-7" width="20" height="9"/></>);
    case "palace":  return s(<><rect x="-13" y="-9" width="26" height="11"/><rect x="-4" y="-13" width="8" height="5"/></>);
    case "column":  return s(<><rect x="-1.6" y="-22" width="3.2" height="22"/><rect x="-4" y="0" width="8" height="3"/><circle cx="0" cy="-24" r="2.4"/></>);
    case "crystal": return s(<><path d="M-13,2 L-13,-6 A13 7 0 0 1 13,-6 L13,2 Z" opacity="0.85"/><line x1="0" y1="-12" x2="0" y2="2" stroke={INK} strokeWidth="0.5"/></>);
    case "clock":   return s(<><rect x="-4" y="-24" width="8" height="24"/><rect x="-5" y="-26" width="10" height="4"/><circle cx="0" cy="-20" r="2" fill={INK}/></>);
    case "gothic":  return s(<><rect x="-10" y="-8" width="20" height="10"/><polygon points="-8,-8 -8,-20 -4,-20 -4,-8"/><polygon points="-6,-24 -8,-20 -4,-20"/></>);
    case "hall":    return s(<><path d="M-10,2 L-10,-5 A10 8 0 0 1 10,-5 L10,2 Z"/></>);
    case "bridge":  return s(<><rect x="-13" y="-14" width="5" height="18"/><rect x="8" y="-14" width="5" height="18"/><rect x="-13" y="-2" width="26" height="3"/><path d="M-8,-2 Q0,-12 8,-2" fill="none" stroke={col} strokeWidth="1.4"/></>);
    case "chimneys":return s(<><rect x="-12" y="-6" width="24" height="9"/><rect x="-11" y="-20" width="3.5" height="14"/><rect x="8" y="-20" width="3.5" height="14"/></>);
    case "tower":   return s(<><rect x="-6" y="-30" width="12" height="32"/><polygon points="-6,-30 0,-36 6,-30"/></>);
    case "wheel":   return <g fill="none" stroke={col} strokeWidth="1.4"><circle cx="0" cy="-9" r="11"/><circle cx="0" cy="-9" r="2" fill={col}/></g>;
    case "gherkin": return s(<><ellipse cx="0" cy="-12" rx="6" ry="15"/></>);
    case "shard":   return s(<><polygon points="0,-34 -6,2 6,2"/></>);
    default:        return s(<rect x="-6" y="-8" width="12" height="10"/>);
  }
}

function arc(from, to, lift) {
  const [x1, y1] = from, [x2, y2] = to;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
  const dx = x2 - x1, dy = y2 - y1;
  const len = Math.hypot(-dy, dx) || 1;
  const cx = mx + (-dy / len) * lift * Math.hypot(dx, dy);
  const cy = my + (dx / len) * lift * Math.hypot(dx, dy);
  return `M ${x1},${y1} Q ${cx.toFixed(1)},${cy.toFixed(1)} ${x2},${y2}`;
}

export default function App() {
  const [i, setI] = useState(8);
  const [lens, setLens] = useState("class"); // 'class' | 'community'
  const [layers, setLayers] = useState({ hoods: true, docks: true, lm: true, flows: true });
  const s = SNAPS[i];
  const toggle = (k) => setLayers((p) => ({ ...p, [k]: !p[k] }));
  const overall = Math.round((s.idx.port + s.idx.fin + s.idx.prim + s.idx.admin) / 4);
  const flowsNow = useMemo(() => FLOWS.filter((f) => i >= f.on[0] && i <= f.on[1]), [i]);

  return (
    <div style={{ minHeight:"100vh", background:`radial-gradient(1400px 800px at 58% -5%, #15242b 0%, ${INK} 55%, #070b0f 100%)`,
      color:PARCH, fontFamily:"'Spectral', Georgia, serif", padding:"18px 16px 44px" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@500;700&family=Spectral:ital,wght@0,300;0,400;0,600;1,400&display=swap');
        .cin{font-family:'Cinzel',serif}
        .flow-dash{stroke-dasharray:5 7;animation:march 1.1s linear infinite}
        @keyframes march{to{stroke-dashoffset:-24}}
        @keyframes glow{0%,100%{opacity:.5}50%{opacity:1}}
        .pulse{animation:glow 2.4s ease-in-out infinite}
        @keyframes pop{from{opacity:0;transform:scale(.6)}to{opacity:1;transform:scale(1)}}
        .lm-pop{animation:pop .5s ease-out}
        input[type=range]{-webkit-appearance:none;appearance:none;height:5px;border-radius:3px;
          background:linear-gradient(90deg,${CRIMSON} 0%,${BRASS} 100%);outline:none}
        input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;width:22px;height:22px;border-radius:50%;
          background:${GOLD};border:2px solid ${INK};cursor:pointer;box-shadow:0 0 0 1px ${BRASS}}
        input[type=range]::-moz-range-thumb{width:22px;height:22px;border-radius:50%;background:${GOLD};
          border:2px solid ${INK};cursor:pointer}
        .btn{cursor:pointer;user-select:none}
      `}</style>

      {/* Header */}
      <div style={{ maxWidth:1320, margin:"0 auto 14px" }}>
        <div className="cin" style={{ fontSize:13, letterSpacing:6, color:BRASS }}>THE METROPOLIS &amp; THE EMPIRE THAT BUILT IT</div>
        <h1 className="cin" style={{ fontSize:42, margin:"2px 0 0", color:PARCH, fontWeight:700, lineHeight:1.02 }}>The Making of London</h1>
        <div style={{ fontSize:15, color:MUTE, marginTop:4, maxWidth:840, fontStyle:"italic" }}>
          1600 – 2024 · neighbourhoods appear as the city grows; switch the lens between Charles Booth's social classes
          and the communities that settled each district — and watch them shift.
        </div>
      </div>

      {/* ── MAP (full width) ── */}
      <div style={{ maxWidth:1320, margin:"0 auto", border:`1px solid ${STEEL}`, borderRadius:10, overflow:"hidden",
        background:`linear-gradient(180deg, ${INK2}, ${INK})`, position:"relative" }}>
        <svg viewBox={`0 0 ${VBW} ${VBH}`} style={{ width:"100%", display:"block" }}>
          <defs><filter id="soft"><feGaussianBlur stdDeviation="2.4" /></filter></defs>

          {/* graticule */}
          {Array.from({length:13}).map((_,k)=><line key={"v"+k} x1={k*107} y1="0" x2={k*107} y2={VBH} stroke={STEEL} strokeWidth="0.5" opacity="0.3"/>)}
          {Array.from({length:9}).map((_,k)=><line key={"h"+k} x1="0" y1={k*107} x2={VBW} y2={k*107} stroke={STEEL} strokeWidth="0.5" opacity="0.3"/>)}

          {/* neighbourhood tiles */}
          {layers.hoods && Z.filter((z)=>i>=z.ap).map((z)=>{
            const { cls, comm } = tileEra(z, i);
            const fill = lens === "class" ? BOOTH[cls].c : COMM[comm].c;
            const bord = lens === "class" ? (BOOTH[cls].b || "rgba(255,255,255,.16)") : "rgba(255,255,255,.16)";
            const tag = lens === "class" ? BOOTH[cls].tag : COMM[comm].tag;
            const darkText = lens === "class" && cls === 0;
            return (
              <g key={z.k}>
                <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="6" fill={fill} fillOpacity="0.82"
                  stroke={bord} strokeWidth="1" style={{ transition:"fill .55s ease, fill-opacity .55s" }} />
                <text x={z.x+z.w/2} y={z.y+z.h/2 - 1} textAnchor="middle" className="cin"
                  fill={darkText ? "#3a2f12" : PARCH} fontSize="12"
                  style={{ paintOrder:"stroke", stroke:darkText?"none":INK, strokeWidth:2.4 }}>{z.name}</text>
                <text x={z.x+z.w/2} y={z.y+z.h/2 + 12} textAnchor="middle"
                  fill={darkText ? "#5a4a1c" : GOLD} fontSize="9.5" fontStyle="italic"
                  style={{ paintOrder:"stroke", stroke:darkText?"none":INK, strokeWidth:2 }}>{tag}</text>
              </g>
            );
          })}

          {/* Isle of Dogs land */}
          <path d={ISLE_PATH} fill="#13212a" stroke={STEEL} strokeWidth="1" opacity="0.55" />

          {/* Thames */}
          <path d={THAMES_PATH} fill="none" stroke={THAMES} strokeWidth="24" strokeLinecap="round" opacity="0.9" />
          <path d={THAMES_PATH} fill="none" stroke={THAMES_HI} strokeWidth="7" strokeLinecap="round" opacity="0.5" />
          <text x="170" y="455" fill={THAMES_HI} fontSize="13" fontStyle="italic" opacity="0.85">River Thames</text>
          <text x="856" y="560" fill={MUTE} fontSize="11" textAnchor="middle" opacity="0.8">Isle of Dogs</text>

          {/* empire flows */}
          {layers.flows && flowsNow.map((f,k)=>{
            const t = FLOW_TARGET[f.to]; if(!t) return null;
            const col = REGION[f.region];
            return (
              <g key={"f"+k}>
                <path d={arc(f.from, t, f.internal?0.18:0.26)} fill="none" stroke={col}
                  strokeWidth={f.internal?1.8:2.6} opacity={f.internal?0.55:0.88}
                  className="flow-dash" strokeDasharray={f.internal?"3 6":"5 7"} />
                <circle cx={t[0]} cy={t[1]} r="3.6" fill={col} className="pulse" />
              </g>
            );
          })}

          {/* dock markers */}
          {layers.docks && DOCKS.filter((d)=>i>=d.found).map((d)=>{
            const dim = i>=11 && d.k!=="royal" ? 0.4 : 1;
            return (
              <g key={d.k} opacity={dim} style={{ transition:"opacity .5s" }}>
                <rect x={d.x-5} y={d.y-5} width="10" height="10" transform={`rotate(45 ${d.x} ${d.y})`}
                  fill={CRIMSON_HI} stroke={INK} strokeWidth="1" />
                <text x={d.x} y={d.y+18} textAnchor="middle" fill={CRIMSON_HI} fontSize="10.5" className="cin"
                  style={{ paintOrder:"stroke", stroke:INK, strokeWidth:3 }}>{d.name}</text>
              </g>
            );
          })}

          {/* landmark buildings */}
          {layers.lm && LM.filter((b)=>i>=b.ap && i<=b.end).map((b)=>(
            <g key={b.k} transform={`translate(${b.x} ${b.y})`} className={i===b.ap?"lm-pop":""}>
              {glyph(b.g, GOLD)}
              <text x="0" y="12" textAnchor="middle" fill={BRASS} fontSize="9.5"
                style={{ paintOrder:"stroke", stroke:INK, strokeWidth:3 }}>{b.label}</text>
            </g>
          ))}

          {/* Whitehall admin marker */}
          {i>=5 && (
            <g>
              <circle cx="470" cy="430" r="3" fill="#7fb0c4" />
              <text x="470" y="421" textAnchor="middle" fill="#7fb0c4" fontSize="9.5" fontStyle="italic"
                style={{ paintOrder:"stroke", stroke:INK, strokeWidth:3 }}>Whitehall · India &amp; Colonial Offices</text>
            </g>
          )}

          {/* compass */}
          <g opacity="0.6"><text x="1244" y="30" fill={BRASS} fontSize="13" textAnchor="middle" className="cin">N</text>
            <line x1="1244" y1="36" x2="1244" y2="62" stroke={BRASS} strokeWidth="1"/><path d="M1244,34 l-4,9 l4,-3 l4,3 z" fill={BRASS}/></g>

          {/* year stamp */}
          <text x="24" y="822" className="cin" fill={GOLD} fontSize="54" fontWeight="700" opacity="0.92">{s.year}</text>
          <text x="26" y="842" fill={MUTE} fontSize="14" fontStyle="italic">{s.era}</text>
        </svg>

        {/* controls overlay */}
        <div style={{ position:"absolute", top:10, left:10, display:"flex", flexDirection:"column", gap:8 }}>
          <div style={{ display:"flex", gap:6 }}>
            {[["class","Social class · Booth"],["community","Community"]].map(([k,lbl])=>(
              <div key={k} className="btn" onClick={()=>setLens(k)}
                style={{ fontSize:11.5, letterSpacing:1, padding:"5px 11px", borderRadius:5,
                  border:`1px solid ${lens===k?GOLD:STEEL}`, background:lens===k?"rgba(240,201,142,.18)":"rgba(12,17,22,.8)",
                  color:lens===k?GOLD:MUTE, fontWeight:lens===k?700:400 }}>{lbl}</div>
            ))}
          </div>
          <div style={{ display:"flex", flexWrap:"wrap", gap:6, maxWidth:360 }}>
            {[["hoods","Neighbourhoods"],["docks","Docks & Port"],["lm","Landmarks"],["flows","Empire flows"]].map(([k,lbl])=>(
              <div key={k} className="btn" onClick={()=>toggle(k)}
                style={{ fontSize:11, letterSpacing:1, padding:"4px 9px", borderRadius:4,
                  border:`1px solid ${layers[k]?BRASS:STEEL}`, background:layers[k]?"rgba(212,162,83,.15)":"rgba(12,17,22,.7)",
                  color:layers[k]?GOLD:MUTE }}>{lbl}</div>
            ))}
          </div>
        </div>
      </div>

      {/* ── PANELS ROW ── */}
      <div style={{ maxWidth:1320, margin:"14px auto 0", display:"grid",
        gridTemplateColumns:"repeat(auto-fit, minmax(240px, 1fr))", gap:12, alignItems:"start" }}>

        {/* lens legend */}
        <Panel accent={lens==="class"?BOOTH[0].c:COMM.court.c}
          title={lens==="class" ? "SOCIAL CLASS — after Booth, 1889" : "COMMUNITY OF EACH DISTRICT"}>
          <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
            {(lens==="class" ? BOOTH.map((b)=>[b.c,b.n,b.b]) : Object.values(COMM).map((c)=>[c.c,c.n])).map(([c,label,bd],k)=>(
              <div key={k} style={{ display:"flex", alignItems:"center", gap:8, fontSize:11.5 }}>
                <span style={{ width:14, height:14, background:c, borderRadius:3, flexShrink:0,
                  border:bd?`1.5px solid ${bd}`:"1px solid rgba(255,255,255,.18)" }} />
                <span style={{ color:PARCH }}>{label}</span>
              </div>
            ))}
          </div>
          <div style={{ fontSize:10.5, color:MUTE, marginTop:8, fontStyle:"italic" }}>
            {lens==="class" ? "Booth's seven classes, mapped by district." : "Dominant community; it shifts as you move through time."}
          </div>
        </Panel>

        <Panel accent={CRIMSON_HI} title="POPULATION">
          <div className="cin" style={{ fontSize:26, color:PARCH, fontWeight:700, lineHeight:1 }}>{s.popText}</div>
          <Bar value={Math.min(100,(s.pop/8615245)*100)} color={CRIMSON_HI} />
          <div style={{ fontSize:12.5, color:GOLD, marginTop:6 }}>{s.rank}</div>
        </Panel>

        <Panel accent={BRASS} title="METROPOLITAN POWER INDEX">
          <div style={{ display:"flex", alignItems:"baseline", gap:8 }}>
            <div className="cin" style={{ fontSize:30, color:GOLD, fontWeight:700 }}>{overall}</div>
            <div style={{ fontSize:11, color:MUTE }}>/ 100 · peak 1901</div>
          </div>
          <Row label="Trade & Port" v={s.idx.port} color={CRIMSON_HI} />
          <Row label="Finance" v={s.idx.fin} color={GOLD} />
          <Row label="Primacy (size)" v={s.idx.prim} color="#7fb0c4" />
          <Row label="Imperial Admin." v={s.idx.admin} color="#7fc49a" />
        </Panel>

        <Panel accent={GOLD} title="THE GREAT INVERSION · PORT ⇄ FINANCE">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            <Twin label="PORT / CARGO" v={s.port} color={CRIMSON_HI} />
            <Twin label="FINANCE" v={s.finance} color={GOLD} />
          </div>
          <div style={{ fontSize:11, color:MUTE, marginTop:8, lineHeight:1.4, fontStyle:"italic" }}>
            The docks rise with the empire and collapse with containerisation; finance rises throughout and takes the docks' own ground.
          </div>
        </Panel>

        <Panel accent={REGION.india} title="EMPIRE FLOWING IN — THIS ERA">
          {flowsNow.length===0 && <div style={{ fontSize:12.5, color:MUTE, fontStyle:"italic" }}>No major colonial flows yet.</div>}
          <div style={{ display:"flex", flexDirection:"column", gap:5 }}>
            {flowsNow.map((f,k)=>(
              <div key={k} style={{ display:"flex", alignItems:"center", gap:8, fontSize:12 }}>
                <span style={{ width:14, height:3, background:REGION[f.region], borderRadius:2, flexShrink:0 }} />
                <span style={{ color:PARCH }}>{f.label}</span>
              </div>
            ))}
          </div>
        </Panel>

        <Panel accent={THAMES_HI} title="THE MOMENT">
          <div style={{ fontSize:13.5, lineHeight:1.5, color:PARCH }}>{s.note}</div>
        </Panel>
      </div>

      {/* ── TIMELINE ── */}
      <div style={{ maxWidth:1320, margin:"18px auto 0", border:`1px solid ${STEEL}`, borderRadius:8,
        padding:"16px 18px 12px", background:INK2 }}>
        <input type="range" min="0" max={SNAPS.length-1} value={i} onChange={(e)=>setI(+e.target.value)} style={{ width:"100%" }} />
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:8 }}>
          {SNAPS.map((sn,k)=>(
            <div key={k} onClick={()=>setI(k)} className="btn" style={{ textAlign:"center", flex:1 }}>
              <div className="cin" style={{ fontSize:12, color:k===i?GOLD:MUTE, fontWeight:k===i?700:400 }}>{sn.year}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ maxWidth:1320, margin:"12px auto 0", fontSize:11, color:MUTE, lineHeight:1.5 }}>
        Social-class colours follow Charles Booth's Descriptive Map of London Poverty (1889) seven-class key (LSE Booth archive / London Museum).
        Community geographies (Huguenot, Irish, Jewish, Italian, Chinese, Bengali, Caribbean / Windrush, etc.) are documented but simplified to one dominant group per district.
        Population: census from 1801; 1939 peak 8,615,245; "world's largest city" ≈1825–1925. Dock dates &amp; cargoes per London Museum / Port of London histories.
        Class values, the Power Index and Port/Finance bars are illustrative; coastline and tile placement are stylised, not survey-accurate.
      </div>
    </div>
  );
}

function Panel({ title, accent, children }) {
  return (
    <div style={{ border:`1px solid ${STEEL}`, borderTop:`3px solid ${accent}`, borderRadius:6,
      padding:"11px 13px", background:"rgba(17,27,34,.72)" }}>
      <div className="cin" style={{ fontSize:11, letterSpacing:1.5, color:accent, marginBottom:8 }}>{title}</div>
      {children}
    </div>
  );
}
function Bar({ value, color }) {
  return <div style={{ height:7, background:"rgba(255,255,255,.08)", borderRadius:4, marginTop:8, overflow:"hidden" }}>
    <div style={{ width:`${value}%`, height:"100%", background:color, borderRadius:4, transition:"width .6s ease" }} /></div>;
}
function Row({ label, v, color }) {
  return <div style={{ marginTop:7 }}>
    <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, color:PARCH }}><span>{label}</span><span style={{ color }}>{v}</span></div>
    <div style={{ height:5, background:"rgba(255,255,255,.08)", borderRadius:3, marginTop:3, overflow:"hidden" }}>
      <div style={{ width:`${v}%`, height:"100%", background:color, transition:"width .6s ease" }} /></div></div>;
}
function Twin({ label, v, color }) {
  return <div>
    <div style={{ fontSize:10, letterSpacing:1, color:MUTE, marginBottom:4 }}>{label}</div>
    <div style={{ height:64, display:"flex", alignItems:"flex-end", background:"rgba(255,255,255,.05)", borderRadius:4, padding:4 }}>
      <div style={{ width:"100%", height:`${v}%`, background:color, borderRadius:3, transition:"height .6s ease" }} /></div>
    <div className="cin" style={{ fontSize:15, color, marginTop:4 }}>{v}</div></div>;
}

// Shared product data — single source of truth across pages.

export const PRODUCTS = [
  { id: 'halo-narrow',   name: 'Halo, narrow',    ref: 'OBJ-R-014', price: 1240000, tone: 'bone',  kind: 'ring',    cat: 'Rings',     mat: '14k yellow gold',     edition: 'Edition 04', stockNew: true,  sizes: ['8','9','10','11','12','13','14'] },
  { id: 'drop-oblong',   name: 'Drop, oblong',    ref: 'OBJ-E-002', price: 480000,  tone: 'ink',   kind: 'earring', cat: 'Earrings',  mat: 'Sterling 925',        edition: 'Edition 03', sizes: ['Pair'] },
  { id: 'anchor-chain',  name: 'Anchor chain',    ref: 'OBJ-N-008', price: 2180000, tone: 'stone', kind: 'chain',   cat: 'Necklaces', mat: '14k yellow gold',     edition: 'Edition 04', sizes: ['42 cm','45 cm','48 cm'] },
  { id: 'vessel-cuff',   name: 'Vessel cuff',     ref: 'OBJ-B-021', price: 690000,  tone: 'warm',  kind: 'cuff',    cat: 'Bracelets', mat: 'Brass, gold-plated',  edition: 'Edition 04', stockNew: true, sizes: ['S','M','L'] },
  { id: 'talisman-small',name: 'Talisman, small', ref: 'OBJ-P-006', price: 1840000, tone: 'blush', kind: 'pendant', cat: 'Necklaces', mat: '18k yellow gold',     edition: 'Edition 03', sizes: ['One'] },
  { id: 'vellum-signet', name: 'Vellum signet',   ref: 'OBJ-R-019', price: 1520000, tone: 'bone',  kind: 'ring',    cat: 'Rings',     mat: '14k yellow gold',     edition: 'Edition 04', sizes: ['9','10','11','12'] },
  { id: 'hour-ii',       name: 'Hour, II',        ref: 'OBJ-O-003', price: 3250000, tone: 'ash',   kind: 'bag',     cat: 'Objects',   mat: 'Solid bronze',        edition: 'Edition 02', sizes: ['One'] },
  { id: 'comma-stud',    name: 'Comma stud',      ref: 'OBJ-E-011', price: 320000,  tone: 'stone', kind: 'earring', cat: 'Earrings',  mat: 'Sterling 925',        edition: 'Edition 04', sizes: ['Pair'] },
  { id: 'bone-broad',    name: 'Bone, broad',     ref: 'OBJ-R-022', price: 980000,  tone: 'warm',  kind: 'ring',    cat: 'Rings',     mat: 'Sterling 925',        edition: 'Edition 03', sizes: ['9','10','11','12','13'] },
  { id: 'marin-mid',     name: 'Marin, mid',      ref: 'OBJ-N-015', price: 1680000, tone: 'ink',   kind: 'chain',   cat: 'Necklaces', mat: '14k yellow gold',     edition: 'Edition 04', sizes: ['45 cm','50 cm'] },
  { id: 'vessel-wide',   name: 'Vessel, wide',    ref: 'OBJ-B-024', price: 880000,  tone: 'blush', kind: 'cuff',    cat: 'Bracelets', mat: 'Brass, gold-plated',  edition: 'Edition 03', sizes: ['S','M','L'] },
  { id: 'iris-pendant',  name: 'Iris pendant',    ref: 'OBJ-P-009', price: 1140000, tone: 'bone',  kind: 'pendant', cat: 'Necklaces', mat: '14k yellow gold',     edition: 'Edition 04', sizes: ['One'] },
];

export const fmtPrice = (n) => '₩ ' + n.toLocaleString('en-US');

export const seasonRelease = (season, year) =>
  (season === 'SS' ? 'March' : 'September') + ` 20${year}`;

export const COLLECTIONS = [
  {
    id: 'fw26', n: '10', year: '26', season: 'FW', title: 'Quiet objects', pieces: 12,
    tone: 'bone', kind: 'ring', palette: ['#ebe5d8', '#c4a472', '#0c0b09'], status: 'current',
    sub: 'A study in restraint. Twelve sculptural pieces, hand-finished in solid gold and matte silver.',
    tagline: 'Twelve pieces. Nothing more.',
    focus: '14k gold · brushed silver',
    note: 'Edition 10 holds the line between ornament and object. Each piece is cast in batches of twelve, filed by hand, and numbered before it leaves the bench.',
    highlights: [
      { n: '01', h: 'Hold the form', body: 'Volumes are kept low. Silhouettes read from a distance but reward the close look.' },
      { n: '02', h: 'Finish matte', body: 'Surfaces are brushed, never mirror-polished. Light stays soft on the skin.' },
      { n: '03', h: 'Number every piece', body: 'Each object is stamped with its edition and sequence before release.' },
    ],
    mood: [
      { cap: 'Morning bench, Edition 10', tone: 'bone', kind: 'ring', ratio: '3/4' },
      { cap: 'Gold under north light', tone: 'warm', kind: 'ring', ratio: '4/5' },
      { cap: 'Wrapped for dispatch', tone: 'stone', kind: 'pendant', ratio: '3/4' },
    ],
    products: ['halo-narrow', 'vellum-signet', 'vessel-cuff', 'anchor-chain', 'iris-pendant', 'comma-stud'],
  },
  {
    id: 'ss26', n: '09', year: '26', season: 'SS', title: 'Object II', pieces: 12,
    tone: 'stone', kind: 'cuff', palette: ['#c9c3b8', '#a8a195', '#1d1b17'],
    sub: 'Smaller volumes, lighter tones. Brass cast from drawings made by the bench, in winter.',
    tagline: 'Winter brass, drawn first.',
    focus: 'Brass · hand sketch',
    note: 'Object II returns to the cuff and the chain — forms that began as pencil lines on vellum, then wax, then metal.',
    highlights: [
      { n: '01', h: 'Draw before cast', body: 'Every piece starts on paper at the bench. The drawing stays with the mould.' },
      { n: '02', h: 'Keep it light', body: 'Profiles are thinner than Edition 10. The wrist carries less weight.' },
      { n: '03', h: 'Plate by hand', body: 'Brass is gold-plated in-house, one bath at a time.' },
    ],
    mood: [
      { cap: 'Vellum drawing, SS 26', tone: 'stone', kind: 'cuff', ratio: '3/4' },
      { cap: 'Wax under work light', tone: 'ink', kind: 'cuff', ratio: '4/5' },
      { cap: 'Cuff on linen', tone: 'warm', kind: 'cuff', ratio: '3/4' },
    ],
    products: ['vessel-cuff', 'vessel-wide', 'marin-mid', 'comma-stud'],
  },
  {
    id: 'fw25', n: '08', year: '25', season: 'FW', title: 'Bone', pieces: 10,
    tone: 'bone', kind: 'pendant', palette: ['#ebe6db', '#c2b8a5', '#8c8479'],
    sub: 'Sculptural pendants and signets, drawn from the shape of bone, river-worn.',
    tagline: 'River-worn, cast solid.',
    focus: 'Pendant · signet',
    note: 'Bone looks to the shoreline — fragments worn smooth, lifted into gold and silver as pendants and quiet signets.',
    highlights: [
      { n: '01', h: 'Study erosion', body: 'Edges are softened, never sharp. The reference is always organic.' },
      { n: '02', h: 'Hang low', body: 'Chains are shorter this season. Pendants sit closer to the collar.' },
      { n: '03', h: 'Mix metals', body: 'Gold and silver appear in the same edition for the first time since Quiet I.' },
    ],
    mood: [
      { cap: 'Pendant on stone', tone: 'bone', kind: 'pendant', ratio: '3/4' },
      { cap: 'Signet, side light', tone: 'warm', kind: 'ring', ratio: '4/5' },
      { cap: 'Chain length test', tone: 'stone', kind: 'chain', ratio: '3/4' },
    ],
    products: ['vellum-signet', 'talisman-small', 'iris-pendant', 'bone-broad'],
  },
  {
    id: 'ss25', n: '07', year: '25', season: 'SS', title: 'Marin', pieces: 12,
    tone: 'blush', kind: 'chain', palette: ['#e3d4c9', '#b89a8a', '#6b2a24'],
    sub: 'A salt collection. Anchor chains, drift rings, and one wide cuff in oxidised silver.',
    tagline: 'Salt air, oxidised silver.',
    focus: 'Chain · drift ring',
    note: 'Marin is the first edition named for weather — humidity at the coast, silver darkened deliberately, gold kept warm against the skin.',
    highlights: [
      { n: '01', h: 'Oxidise on purpose', body: 'Silver is darkened in-house, then stabilised so the tone holds.' },
      { n: '02', h: 'Anchor the chain', body: 'Link shapes reference harbour hardware, scaled to the body.' },
      { n: '03', h: 'One wide cuff', body: 'A single cuff anchors the edition — the widest we have cast.' },
    ],
    mood: [
      { cap: 'Chain on sail cloth', tone: 'blush', kind: 'chain', ratio: '3/4' },
      { cap: 'Oxidised link detail', tone: 'ink', kind: 'chain', ratio: '4/5' },
      { cap: 'Wide cuff, dusk', tone: 'warm', kind: 'cuff', ratio: '3/4' },
    ],
    products: ['anchor-chain', 'marin-mid', 'halo-narrow', 'bone-broad'],
  },
  {
    id: 'fw24', n: '06', year: '24', season: 'FW', title: 'Halo', pieces: 12,
    tone: 'warm', kind: 'ring', palette: ['#e0d3bd', '#b89968', '#3a2e1d'],
    sub: 'The Halo series begins. A narrow band, a wide band, a signet — all in solid gold.',
    tagline: 'Where the Halo line begins.',
    focus: 'Solid gold bands',
    note: 'Halo introduces a family of rings that will return each year — a narrow band, a wide band, a signet. All cast in 14k gold.',
    highlights: [
      { n: '01', h: 'Name the series', body: 'Halo becomes a recurring form — not a one-season shape.' },
      { n: '02', h: 'Cast thick', body: 'Bands are heavier than they appear. Weight is part of the comfort.' },
      { n: '03', h: 'Warm the gold', body: 'Alloy is slightly rosé this year, photographed at sunset.' },
    ],
    mood: [
      { cap: 'Narrow band, first cast', tone: 'warm', kind: 'ring', ratio: '3/4' },
      { cap: 'Stacked on linen', tone: 'bone', kind: 'ring', ratio: '4/5' },
      { cap: 'Signet in progress', tone: 'warm', kind: 'ring', ratio: '3/4' },
    ],
    products: ['halo-narrow', 'vellum-signet', 'bone-broad', 'vessel-cuff'],
  },
  {
    id: 'ss24', n: '05', year: '24', season: 'SS', title: 'Sand & stone', pieces: 10,
    tone: 'ash', kind: 'bag', palette: ['#d4ccbe', '#afa493', '#5c554a'],
    sub: 'A first edition of objects. Solid bronze hours, paper-weights, small things for the desk.',
    tagline: 'Objects for the desk.',
    focus: 'Bronze · desk objects',
    note: 'Sand & stone moves away from the body — bronze hours, paper-weights, small tools for the quiet room.',
    highlights: [
      { n: '01', h: 'Leave the body', body: 'This edition sits on tables and shelves, not on skin.' },
      { n: '02', h: 'Cast bronze', body: 'Bronze is patinated by hand with ash and oil.' },
      { n: '03', h: 'Edition the hour', body: 'The Hour object is numbered — one mould, twelve casts.' },
    ],
    mood: [
      { cap: 'Hour II on desk', tone: 'ash', kind: 'bag', ratio: '3/4' },
      { cap: 'Bronze patina test', tone: 'warm', kind: 'bag', ratio: '4/5' },
      { cap: 'Paper-weight study', tone: 'stone', kind: 'ring', ratio: '3/4' },
    ],
    products: ['hour-ii', 'vessel-wide', 'iris-pendant'],
  },
  {
    id: 'fw23', n: '04', year: '23', season: 'FW', title: 'Carbon', pieces: 11,
    tone: 'ink', kind: 'earring', palette: ['#1d1b17', '#5c554a', '#d9d1bf'],
    sub: 'Oxidised silver. The atelier\'s first dark edition — earrings and a single, long chain.',
    tagline: 'The first dark edition.',
    focus: 'Oxidised silver',
    note: 'Carbon turns the lights down — oxidised silver earrings, a long chain, and the studio photographed as if at closing time.',
    highlights: [
      { n: '01', h: 'Go dark', body: 'Silver is oxidised until near-black, then brushed back at the edges.' },
      { n: '02', h: 'Long chain', body: 'One chain runs the length of the edition — the longest we have made.' },
      { n: '03', h: 'Pair only', body: 'Earrings are sold as pairs, never singles.' },
    ],
    mood: [
      { cap: 'Closing light, FW 23', tone: 'ink', kind: 'earring', ratio: '3/4' },
      { cap: 'Oblong drop, profile', tone: 'ink', kind: 'earring', ratio: '4/5' },
      { cap: 'Chain on felt', tone: 'stone', kind: 'chain', ratio: '3/4' },
    ],
    products: ['drop-oblong', 'comma-stud', 'marin-mid'],
  },
  {
    id: 'ss23', n: '03', year: '23', season: 'SS', title: 'Light study', pieces: 9,
    tone: 'warm', kind: 'pendant', palette: ['#f3efe7', '#b89968', '#5c554a'],
    sub: 'On the patina of gold. Nine pieces, brushed by hand, photographed in the morning.',
    tagline: 'Morning gold, brushed.',
    focus: 'Gold patina',
    note: 'Light study is an essay on reflection — nine pieces, each brushed a different direction, photographed before noon.',
    highlights: [
      { n: '01', h: 'Brush one way', body: 'Every surface has a grain. We choose its direction and keep it.' },
      { n: '02', h: 'Photograph early', body: 'Campaign images are made between eight and ten — no studio lamps.' },
      { n: '03', h: 'Keep the count low', body: 'Nine pieces only. The smallest edition since Quiet I.' },
    ],
    mood: [
      { cap: 'North window, 08:12', tone: 'warm', kind: 'pendant', ratio: '3/4' },
      { cap: 'Brush test strip', tone: 'bone', kind: 'pendant', ratio: '4/5' },
      { cap: 'Talisman on cloth', tone: 'warm', kind: 'pendant', ratio: '3/4' },
    ],
    products: ['talisman-small', 'iris-pendant', 'halo-narrow'],
  },
  {
    id: 'fw22', n: '02', year: '22', season: 'FW', title: 'Vessel', pieces: 10,
    tone: 'ink', kind: 'cuff', palette: ['#0c0b09', '#5c554a', '#b89968'],
    sub: 'The Vessel cuff is introduced. Brass first, gold-plated by hand at the bench.',
    tagline: 'The Vessel cuff debuts.',
    focus: 'Brass cuff',
    note: 'Vessel names the cuff that will define the house — cast in brass, plated by hand, wide enough to read from across the room.',
    highlights: [
      { n: '01', h: 'Introduce Vessel', body: 'The cuff shape is new — architectural, not ornamental.' },
      { n: '02', h: 'Plate in-house', body: 'Gold plating begins at the bench with this edition.' },
      { n: '03', h: 'Archive the mould', body: 'Moulds are kept after close — every edition can be reordered.' },
    ],
    mood: [
      { cap: 'First Vessel cast', tone: 'ink', kind: 'cuff', ratio: '3/4' },
      { cap: 'Plating bath', tone: 'warm', kind: 'cuff', ratio: '4/5' },
      { cap: 'Cuff on dark cloth', tone: 'ink', kind: 'cuff', ratio: '3/4' },
    ],
    products: ['vessel-cuff', 'vessel-wide', 'anchor-chain'],
  },
  {
    id: 'ss22', n: '01', year: '22', season: 'SS', title: 'Quiet I', pieces: 8,
    tone: 'bone', kind: 'ring', palette: ['#f3efe7', '#ebe6db', '#5c554a'], status: 'archive',
    sub: 'The first edition. Sold from a typed list, by post. Eight pieces, since archived.',
    tagline: 'The first eight.',
    focus: 'First edition',
    note: 'Quiet I is the origin — eight rings and pendants, typed on a single sheet, sent by post. The archive is closed; pieces are made to order.',
    highlights: [
      { n: '01', h: 'Type the list', body: 'The first catalogue was a single typed page, mailed by hand.' },
      { n: '02', h: 'Post only', body: 'No studio shop. Orders arrived as letters.' },
      { n: '03', h: 'Close the edition', body: 'Eight pieces, then stop. The moulds remain for repair and reorder.' },
    ],
    mood: [
      { cap: 'Typed list, 2022', tone: 'bone', kind: 'ring', ratio: '3/4' },
      { cap: 'First parcel, ready', tone: 'stone', kind: 'pendant', ratio: '4/5' },
      { cap: 'Archive shelf', tone: 'bone', kind: 'ring', ratio: '3/4' },
    ],
    products: ['halo-narrow', 'vellum-signet', 'iris-pendant'],
  },
];

export function getCollection(id) {
  return COLLECTIONS.find((c) => c.id === id) ?? null;
}

export function getCollectionProducts(collection) {
  if (!collection?.products) return [];
  return collection.products
    .map((pid) => PRODUCTS.find((p) => p.id === pid))
    .filter(Boolean);
}

export function splitCollectionTitle(title) {
  const words = title.split(' ');
  if (words.length < 2) return { lead: '', italic: title };
  return { lead: words.slice(0, -1).join(' '), italic: words.slice(-1)[0] };
}

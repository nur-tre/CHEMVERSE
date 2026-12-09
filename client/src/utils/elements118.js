// [symbol, name, standard atomic weight] — all 118 known elements
const RAW = [
  ['H','Hydrogen',1.008],['He','Helium',4.0026],['Li','Lithium',6.94],['Be','Beryllium',9.0122],
  ['B','Boron',10.81],['C','Carbon',12.011],['N','Nitrogen',14.007],['O','Oxygen',15.999],
  ['F','Fluorine',18.998],['Ne','Neon',20.180],['Na','Sodium',22.990],['Mg','Magnesium',24.305],
  ['Al','Aluminium',26.982],['Si','Silicon',28.085],['P','Phosphorus',30.974],['S','Sulfur',32.06],
  ['Cl','Chlorine',35.45],['Ar','Argon',39.948],['K','Potassium',39.098],['Ca','Calcium',40.078],
  ['Sc','Scandium',44.956],['Ti','Titanium',47.867],['V','Vanadium',50.942],['Cr','Chromium',51.996],
  ['Mn','Manganese',54.938],['Fe','Iron',55.845],['Co','Cobalt',58.933],['Ni','Nickel',58.693],
  ['Cu','Copper',63.546],['Zn','Zinc',65.38],['Ga','Gallium',69.723],['Ge','Germanium',72.630],
  ['As','Arsenic',74.922],['Se','Selenium',78.971],['Br','Bromine',79.904],['Kr','Krypton',83.798],
  ['Rb','Rubidium',85.468],['Sr','Strontium',87.62],['Y','Yttrium',88.906],['Zr','Zirconium',91.224],
  ['Nb','Niobium',92.906],['Mo','Molybdenum',95.95],['Tc','Technetium',98],['Ru','Ruthenium',101.07],
  ['Rh','Rhodium',102.91],['Pd','Palladium',106.42],['Ag','Silver',107.87],['Cd','Cadmium',112.41],
  ['In','Indium',114.82],['Sn','Tin',118.71],['Sb','Antimony',121.76],['Te','Tellurium',127.60],
  ['I','Iodine',126.90],['Xe','Xenon',131.29],['Cs','Caesium',132.91],['Ba','Barium',137.33],
  ['La','Lanthanum',138.91],['Ce','Cerium',140.12],['Pr','Praseodymium',140.91],['Nd','Neodymium',144.24],
  ['Pm','Promethium',145],['Sm','Samarium',150.36],['Eu','Europium',151.96],['Gd','Gadolinium',157.25],
  ['Tb','Terbium',158.93],['Dy','Dysprosium',162.50],['Ho','Holmium',164.93],['Er','Erbium',167.26],
  ['Tm','Thulium',168.93],['Yb','Ytterbium',173.05],['Lu','Lutetium',174.97],['Hf','Hafnium',178.49],
  ['Ta','Tantalum',180.95],['W','Tungsten',183.84],['Re','Rhenium',186.21],['Os','Osmium',190.23],
  ['Ir','Iridium',192.22],['Pt','Platinum',195.08],['Au','Gold',196.97],['Hg','Mercury',200.59],
  ['Tl','Thallium',204.38],['Pb','Lead',207.2],['Bi','Bismuth',208.98],['Po','Polonium',209],
  ['At','Astatine',210],['Rn','Radon',222],['Fr','Francium',223],['Ra','Radium',226],
  ['Ac','Actinium',227],['Th','Thorium',232.04],['Pa','Protactinium',231.04],['U','Uranium',238.03],
  ['Np','Neptunium',237],['Pu','Plutonium',244],['Am','Americium',243],['Cm','Curium',247],
  ['Bk','Berkelium',247],['Cf','Californium',251],['Es','Einsteinium',252],['Fm','Fermium',257],
  ['Md','Mendelevium',258],['No','Nobelium',259],['Lr','Lawrencium',262],['Rf','Rutherfordium',267],
  ['Db','Dubnium',268],['Sg','Seaborgium',269],['Bh','Bohrium',270],['Hs','Hassium',277],
  ['Mt','Meitnerium',278],['Ds','Darmstadtium',281],['Rg','Roentgenium',282],['Cn','Copernicium',285],
  ['Nh','Nihonium',286],['Fl','Flerovium',289],['Mc','Moscovium',290],['Lv','Livermorium',293],
  ['Ts','Tennessine',294],['Og','Oganesson',294],
];

const category = (n) => {
  if ([2,10,18,36,54,86,118].includes(n)) return 'Noble gas';
  if ([9,17,35,53,85,117].includes(n)) return 'Halogen';
  if ([3,11,19,37,55,87].includes(n)) return 'Alkali metal';
  if ([4,12,20,38,56,88].includes(n)) return 'Alkaline earth';
  if (n >= 57 && n <= 71) return 'Lanthanide';
  if (n >= 89 && n <= 103) return 'Actinide';
  if ([5,14,32,33,51,52].includes(n)) return 'Metalloid';
  if ([6,7,8,15,16,34].includes(n)) return 'Non-metal';
  if (n >= 93) return 'Synthetic';
  return 'Metal';
};

const shells = (n) => {
  const caps = [2, 8, 18, 32, 32, 18, 8, 2];
  const out = [];
  let left = n;
  for (const cap of caps) { if (left <= 0) break; const v = Math.min(left, cap); out.push(v); left -= v; }
  return out;
};

export const ELEMENTS = RAW.map(([symbol, name, mass], i) => ({
  symbol, name, number: i + 1, mass, category: category(i + 1), shells: shells(i + 1),
})).map((e) => [e.symbol, e.name, e.number, String(e.mass), e.shells.join(', '), e.category]);

export const BY_SYMBOL = Object.fromEntries(ELEMENTS.map((e) => [e[0], e]));

export const parseFormula = (formula) => {
  const tokens = String(formula).match(/[A-Z][a-z]?\d*/g) || [];
  const parts = [];
  for (const token of tokens) {
    const m = token.match(/^([A-Z][a-z]?)(\d*)$/);
    if (!m || !BY_SYMBOL[m[1]]) return null;
    parts.push({ symbol: m[1], count: m[2] ? Number(m[2]) : 1, mass: Number(BY_SYMBOL[m[1]][3]) });
  }
  return parts.length ? parts : null;
};

export const molarMass = (formula) => {
  const parts = parseFormula(formula);
  if (!parts) return null;
  return {
    parts: parts.map((p) => ({ ...p, total: +(p.mass * p.count).toFixed(4) })),
    mass: +parts.reduce((s, p) => s + p.mass * p.count, 0).toFixed(4),
  };
};

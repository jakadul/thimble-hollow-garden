// Fixed numbers of Thimble Hollow: canvas size, calendar length, energy and water budgets, and the
// year's coin goals. Nothing here draws or mutates; every other module reads from it.
export const WIDTH = 1280;
export const HEIGHT = 720;

export const SEASON_NAMES = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = DAYS_PER_SEASON * SEASON_NAMES.length;
/** Coins to earn inside each season to keep the Hollow's fair ribbon. */
export const SEASON_GOALS = [200, 480, 850, 420];

export const ENERGY_MAX = 40;
export const CAN_MAX = 12;
export const WATER_ADD = 60;
export const MOISTURE_MAX = 100;
/** A plant is fed overnight only when its soil holds at least this much water. */
export const FED_MIN = 30;
export const THIRST_LIMIT = 2;
/** Water that evaporates from a bed each night, by season. */
export const EVAPORATION = [22, 38, 22, 10];
export const RAIN_FILL = 90;
export const SNOW_FILL = 60;
export const FERTILITY_START = 70;
export const COMPOST_BOOST = 40;
export const COMPOST_COST = 12;

/** Chance a planted plot gets pests on a night, by season, and how much a pest slows its growth. */
export const PEST_CHANCE = [0.05, 0.09, 0.06, 0];
export const PEST_SPREAD = 0.3;
export const PEST_SLOWDOWN = 0.5;

export const COST = { pest: 0.5, till: 1, plant: 1, water: 0.5, harvest: 1, compost: 1, refill: 1, clear: 1 };

export const START = { coins: 60, compost: 1, seeds: { radish: 4, lettuce: 2, pea: 2 }, tilledBeds: 1 };

export const TILE = 76;
export const BED_COLS = 4;
export const BED_ROWS = 3;
/** Top-left corner and deed price of the four raised beds; the first two are open from day one. */
export const BEDS = [
  { x: 244, y: 96, deed: 0 },
  { x: 612, y: 96, deed: 0 },
  { x: 244, y: 388, deed: 220 },
  { x: 612, y: 388, deed: 420 },
];
export const PLOTS_PER_BED = BED_COLS * BED_ROWS;
export const PLOT_COUNT = PLOTS_PER_BED * BEDS.length;

export const TOOLS = ['hoe', 'seeds', 'can', 'sickle', 'compost'];
export const TOOL_LABELS = ['Hoe', 'Seeds', 'Can', 'Sickle', 'Compost'];

export const PALETTE = {
  ink: '#2a2118',
  cream: '#f6edd2',
  paper: '#efe2bd',
  panel: '#3b2d20',
  panelEdge: '#241a12',
  loam: '#6a4629',
  loamWet: '#3f2813',
  grass: '#6f9f45',
  grassDark: '#557f33',
  wood: '#a8733c',
  woodDark: '#7a4f26',
  water: '#4aa3d8',
  coin: '#f2c230',
  leaf: '#4f9a3a',
  leafLight: '#86c24f',
  spring: '#e58fb6',
  summer: '#f2b630',
  autumn: '#d9702a',
  winter: '#7fb4de',
  danger: '#d2483a',
  good: '#7fcf5a',
};
export const SEASON_COLORS = [PALETTE.spring, PALETTE.summer, PALETTE.autumn, PALETTE.winter];

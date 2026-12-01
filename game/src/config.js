// config.js — Teras Surya (kebun atap kota, 4 musim)
// Hanya berisi konstanta konfigurasi. Classic script, tanpa import/export.
// Catatan: tanaman tumbuh hanya bila kelembapan bedengan >= 30 (aturan di state.js).

const CANVAS_WIDTH = 1280;
const CANVAS_HEIGHT = 720;

const GRID_COLS = 4;
const GRID_ROWS = 3; // total 12 bedengan

const SEASON_DAYS = 28; // hari per musim

const SEASONS = [
  {
    id: "semi",
    name: "Musim Semi",
    skyTop: "#d6f5c9",
    skyBottom: "#f3ffe6",
    leaf: "#7ed957",
    accent: "#ffb7c5"
  },
  {
    id: "panas",
    name: "Musim Panas",
    skyTop: "#4fc3f7",
    skyBottom: "#b3e5fc",
    leaf: "#4caf50",
    accent: "#ffd54f"
  },
  {
    id: "gugur",
    name: "Musim Gugur",
    skyTop: "#f2a65a",
    skyBottom: "#ffe3b8",
    leaf: "#e07b39",
    accent: "#c2410c"
  },
  {
    id: "dingin",
    name: "Musim Dingin",
    skyTop: "#a3b8e8",
    skyBottom: "#e8e0f5",
    leaf: "#cfe2f3",
    accent: "#8fa8d8"
  }
];

const CROPS = [
  {
    id: "tomat",
    name: "Tomat Surya",
    color: "#3f9e4d",
    fruitColor: "#e53935",
    growDays: 5,
    seedPrice: 6,
    sellPrice: 16,
    bestSeason: "panas",
    shape: "round"
  },
  {
    id: "wortel",
    name: "Wortel Jingga",
    color: "#4caf50",
    fruitColor: "#ff8c00",
    growDays: 4,
    seedPrice: 4,
    sellPrice: 12,
    bestSeason: "gugur",
    shape: "root"
  },
  {
    id: "labu",
    name: "Labu Emas",
    color: "#3d8b40",
    fruitColor: "#ffb300",
    growDays: 7,
    seedPrice: 8,
    sellPrice: 26,
    bestSeason: "gugur",
    shape: "round"
  },
  {
    id: "stroberi",
    name: "Stroberi Embun",
    color: "#4a9d4a",
    fruitColor: "#ff2d55",
    growDays: 6,
    seedPrice: 7,
    sellPrice: 22,
    bestSeason: "semi",
    shape: "berry"
  },
  {
    id: "jagung",
    name: "Jagung Langit",
    color: "#5fa83a",
    fruitColor: "#ffd93b",
    growDays: 6,
    seedPrice: 6,
    sellPrice: 20,
    bestSeason: "panas",
    shape: "stalk"
  },
  {
    id: "bungamatahari",
    name: "Matahari Kuning",
    color: "#4caf50",
    fruitColor: "#f5b301",
    growDays: 5,
    seedPrice: 5,
    sellPrice: 15,
    bestSeason: "panas",
    shape: "flower"
  },
  {
    id: "cabai",
    name: "Cabai Api",
    color: "#3f8f3f",
    fruitColor: "#ff3d00",
    growDays: 5,
    seedPrice: 5,
    sellPrice: 18,
    bestSeason: "panas",
    shape: "pod"
  },
  {
    id: "selada",
    name: "Selada Segar",
    color: "#66bb6a",
    fruitColor: "#9ccc65",
    growDays: 3,
    seedPrice: 3,
    sellPrice: 9,
    bestSeason: "semi",
    shape: "leaf"
  }
];

const START_COINS = 60;

const SEASON_TARGET = 20; // target jumlah panen per musim

const TOOL_IDS = ["tanam", "siram", "panen"];

const TOOL_NAMES = {
  tanam: "Tanam",
  siram: "Siram",
  panen: "Panen"
};

const WEATHER_TYPES = ["cerah", "hujan", "berawan"];

const PALETTE = {
  soil: "#8b5a2b",
  soilDark: "#5e3a1a",
  bedWood: "#a9744f",
  panel: "#fff8ec",
  panelBorder: "#d9b48f",
  textDark: "#3b2a1a",
  textLight: "#fffdf5",
  gold: "#f5b301",
  water: "#4fc3f7"
};

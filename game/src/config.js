// config.js — semua data statis Teras Surya: tanaman, musim, harga, papan.
// Tidak ada logika permainan di sini; file ini hanya tabel yang dibaca state.js.

var GAME_TITLE = "TERAS SURYA";
var GAME_TAGLINE = "Tanam di atap kota, panen di empat musim.";
var CANVAS_W = 1280;
var CANVAS_H = 720;
var BEDS_COLS = 4;
var BEDS_ROWS = 3;
var BED_COUNT = 12;
var SEASON_DAYS = 28;
var SEASON_TARGET = 20;
var START_COINS = 60;
var MOISTURE_MAX = 100;
var MOISTURE_DRAIN = 25;
var MOISTURE_MIN_GROW = 30;
var PEST_CHANCE = 0.12;

// Delapan tanaman atap kota. days = hari tumbuh normal; season = musim bonusnya.
var CROPS = [
  { id: "tomat",    name: "Tomat Surya",    short: "Tomat",    days: 4, seed: 5, sell: 16, season: 1, leaf: "#2e7d32", fruit: "#e53935", shape: "round" },
  { id: "wortel",   name: "Wortel Jingga",  short: "Wortel",   days: 3, seed: 4, sell: 12, season: 0, leaf: "#388e3c", fruit: "#fb8c00", shape: "root" },
  { id: "labu",     name: "Labu Emas",     short: "Labu",     days: 7, seed: 8, sell: 26, season: 1, leaf: "#33691e", fruit: "#ffb300", shape: "round" },
  { id: "stroberi", name: "Stroberi Embun", short: "Stroberi", days: 5, seed: 6, sell: 20, season: 0, leaf: "#1b5e20", fruit: "#d81b60", shape: "berry" },
  { id: "jagung",   name: "Jagung Langit",  short: "Jagung",   days: 6, seed: 7, sell: 22, season: 1, leaf: "#558b2f", fruit: "#fdd835", shape: "tall" },
  { id: "matahari", name: "Matahari Kuning", short: "Matahari", days: 5, seed: 6, sell: 18, season: 1, leaf: "#33691e", fruit: "#ffca28", shape: "flower" },
  { id: "cabai",    name: "Cabai Api",      short: "Cabai",    days: 4, seed: 5, sell: 17, season: 2, leaf: "#2e7d32", fruit: "#c62828", shape: "berry" },
  { id: "selada",   name: "Selada Segar",   short: "Selada",   days: 3, seed: 3, sell: 10, season: 3, leaf: "#7cb342", fruit: "#aeea00", shape: "leaf" }
];

var SEASONS = [
  { name: "Semi",   sky: "#aee2ff", sky2: "#e8f7ff", hill: "#7fb069", sun: "#ffd54f", rain: 0.18, note: "Musim tanam: wortel & stroberi bersinar." },
  { name: "Kemarau", sky: "#ffe082", sky2: "#fff3c4", hill: "#c9a227", sun: "#ff9800", rain: 0.06, note: "Panas terik: tomat, labu & jagung panen besar." },
  { name: "Hujan",  sky: "#90a4ae", sky2: "#cfd8dc", hill: "#558b2f", sun: "#eceff1", rain: 0.45, note: "Hujan sering menyiram: cabai tumbuh cepat." },
  { name: "Dingin", sky: "#b3c6e8", sky2: "#e3ecf7", hill: "#8d9db6", sun: "#fff9c4", rain: 0.12, note: "Udara dingin: selada paling betah." }
];
// Keterangan musim tampil di bawah kalender, jadi pemain selalu tahu tanaman
// musim mana yang tumbuh 1 hari lebih cepat dan dijual 1,5x lipat.

var TOOLS = [
  { id: "plant", key: "1", label: "Tanam",  hint: "Pilih benih, klik bedengan kosong" },
  { id: "water", key: "2", label: "Siram",  hint: "Klik bedengan untuk menyiram" },
  { id: "harvest", key: "3", label: "Panen", hint: "Klik tanaman matang berbintang" }
];

function cropById(cropId) {
  for (var i = 0; i < CROPS.length; i++) {
    if (CROPS[i].id === cropId) return CROPS[i];
  }
  return null;
}

function seasonOf(dayOfYear) {
  return Math.floor((dayOfYear - 1) / SEASON_DAYS) % SEASONS.length;
}

function dayInSeason(dayOfYear) {
  return ((dayOfYear - 1) % SEASON_DAYS) + 1;
}

function isSeasonCrop(crop, seasonIndex) {
  return crop.season === seasonIndex;
}

function growDaysFor(crop, seasonIndex) {
  return isSeasonCrop(crop, seasonIndex) ? Math.max(2, crop.days - 1) : crop.days;
}

function sellPriceFor(crop, seasonIndex) {
  return isSeasonCrop(crop, seasonIndex) ? Math.round(crop.sell * 1.5) : crop.sell;
}

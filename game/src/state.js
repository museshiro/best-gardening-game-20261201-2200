// state.js — aturan main Teras Surya: tanam, siram, panen, beli benih, jual panen, ganti hari.
function cropById(cropId) {
  if (!cropId) return null;
  for (var i = 0; i < CROPS.length; i++) {
    if (CROPS[i].id === cropId) return CROPS[i];
  }
  return null;
}

function seasonIndexOfDay(day) {
  return Math.floor((day - 1) / SEASON_DAYS) % 4;
}

function seasonOfDay(day) {
  return SEASONS[seasonIndexOfDay(day)];
}

function dayInSeason(day) {
  return ((day - 1) % SEASON_DAYS) + 1;
}

function effectiveGrowDays(crop, day) {
  if (!crop) return Infinity;
  var season = seasonOfDay(day);
  if (season && crop.bestSeason === season.id) {
    return Math.max(1, crop.growDays - 1);
  }
  return crop.growDays;
}

function isPlotMature(plot, day) {
  if (!plot || !plot.cropId) return false;
  var crop = cropById(plot.cropId);
  if (!crop) return false;
  return plot.growth >= effectiveGrowDays(crop, day);
}

function growthStage(plot, day) {
  if (!plot || !plot.cropId) return 0;
  var crop = cropById(plot.cropId);
  if (!crop) return 0;
  var eff = effectiveGrowDays(crop, day);
  if (plot.growth >= eff) return 4;
  var ratio = plot.growth / eff;
  if (ratio < 1 / 3) return 1;
  if (ratio < 2 / 3) return 2;
  return 3;
}

function createGardenState(seed) {
  var usedSeed = seed || 1;
  var totalPlots = GRID_COLS * GRID_ROWS;
  var state = {
    seed: usedSeed,
    rng: makeSeededRandom(usedSeed),
    day: 1,
    coins: START_COINS,
    weather: "cerah",
    plots: [],
    seeds: {},
    harvest: {},
    harvestedThisSeason: 0,
    totalHarvested: 0,
    totalEarned: 0,
    message: "",
    selectedCropId: "tomat",
    selectedTool: "siram",
    seasonChanged: false
  };

  for (var i = 0; i < totalPlots; i++) {
    state.plots.push({ cropId: null, growth: 0, moisture: 0, pest: false });
  }

  for (var c = 0; c < CROPS.length; c++) {
    state.seeds[CROPS[c].id] = 2;
    state.harvest[CROPS[c].id] = 0;
  }

  return state;
}

function plantSeed(state, plotIndex, cropId) {
  var plot = state.plots[plotIndex];
  if (!plot) {
    state.message = "Bedengan tidak ditemukan.";
    return false;
  }
  if (plot.cropId) {
    state.message = "Bedengan sudah ditanami.";
    return false;
  }
  var crop = cropById(cropId);
  if (!crop) {
    state.message = "Tanaman tidak dikenal.";
    return false;
  }
  var stock = state.seeds[cropId] || 0;
  if (stock <= 0) {
    state.message = "Benih " + crop.name + " habis.";
    return false;
  }
  state.seeds[cropId] = stock - 1;
  plot.cropId = cropId;
  plot.growth = 0;
  plot.moisture = 40;
  plot.pest = false;
  state.message = "Menanam " + crop.name + ".";
  return true;
}

function waterPlot(state, plotIndex) {
  var plot = state.plots[plotIndex];
  if (!plot || !plot.cropId) return false;
  plot.moisture = 100;
  var crop = cropById(plot.cropId);
  state.message = "Menyiram " + (crop ? crop.name : "tanaman") + ".";
  return true;
}

function harvestPlot(state, plotIndex) {
  var plot = state.plots[plotIndex];
  if (!plot || !plot.cropId) return false;
  if (!isPlotMature(plot, state.day)) return false;
  var crop = cropById(plot.cropId);
  if (!crop) return false;
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.harvestedThisSeason += 1;
  state.totalHarvested += 1;
  plot.cropId = null;
  plot.growth = 0;
  plot.moisture = 20;
  plot.pest = false;
  state.message = "Panen " + crop.name + "!";
  return true;
}

function clearPest(state, plotIndex) {
  var plot = state.plots[plotIndex];
  if (!plot || !plot.cropId || !plot.pest) return false;
  plot.pest = false;
  state.message = "Hama dibersihkan!";
  return true;
}

function buySeeds(state, cropId, count) {
  var n = (typeof count === "number" && count > 0) ? Math.floor(count) : 1;
  var crop = cropById(cropId);
  if (!crop) {
    state.message = "Tanaman tidak dikenal.";
    return false;
  }
  var cost = crop.seedPrice * n;
  if (state.coins < cost) {
    state.message = "Koin tidak cukup untuk membeli " + n + " benih " + crop.name + ".";
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] || 0) + n;
  state.message = "Membeli " + n + " benih " + crop.name + " seharga " + cost + " koin.";
  return true;
}

function sellHarvest(state) {
  var season = seasonOfDay(state.day);
  var total = 0;
  var any = false;
  for (var id in state.harvest) {
    if (!state.harvest.hasOwnProperty(id)) continue;
    var amount = state.harvest[id] || 0;
    if (amount <= 0) continue;
    any = true;
    var crop = cropById(id);
    if (!crop) continue;
    var price = crop.sellPrice;
    if (season && crop.bestSeason === season.id) {
      price = Math.floor(crop.sellPrice * 1.5);
    }
    total += price * amount;
  }
  if (!any) {
    state.message = "Belum ada panen";
    return 0;
  }
  for (var k in state.harvest) {
    if (state.harvest.hasOwnProperty(k)) state.harvest[k] = 0;
  }
  state.coins += total;
  state.totalEarned += total;
  state.message = "Menjual hasil panen: +" + total + " koin.";
  return total;
}

function advanceGardenDay(state) {
  state.day += 1;
  state.seasonChanged = false;

  for (var i = 0; i < state.plots.length; i++) {
    var p = state.plots[i];
    p.moisture = Math.max(0, p.moisture - 25);
  }

  var roll = state.rng ? state.rng() : Math.random();
  var weather = "cerah";
  if (roll < 0.25) {
    weather = "hujan";
  } else if (roll < 0.40) {
    weather = "berawan";
  }
  state.weather = weather;

  if (weather === "hujan") {
    for (var r = 0; r < state.plots.length; r++) {
      state.plots[r].moisture = 100;
    }
  }

  var season = seasonOfDay(state.day);
  for (var g = 0; g < state.plots.length; g++) {
    var plot = state.plots[g];
    if (!plot.cropId) continue;
    if (plot.pest) continue;
    if (plot.moisture < 30) continue;
    var crop = cropById(plot.cropId);
    if (!crop) continue;
    var boost = (season && crop.bestSeason === season.id) ? 2 : 1;
    plot.growth += boost;
  }

  var plantedIndices = [];
  for (var j = 0; j < state.plots.length; j++) {
    if (state.plots[j].cropId) plantedIndices.push(j);
  }
  if (plantedIndices.length > 0 && randomChance(state.rng, 0.12)) {
    var idx = pickRandom(state.rng, plantedIndices);
    var target = state.plots[idx];
    if (target && !target.pest) {
      target.pest = true;
    }
  }

  if (dayInSeason(state.day) === 1 && state.day > 1) {
    state.harvestedThisSeason = 0;
    state.seasonChanged = true;
    state.message = "Musim baru: " + (season ? season.name : "");
  } else if (weather === "hujan") {
    state.message = "Hujan menyiram semua bedengan!";
  }

  return state;
}

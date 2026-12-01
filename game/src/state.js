// state.js — keadaan permainan Teras Surya dan semua aturan hariannya:
// menanam, menyiram, tumbuh, hama, hujan, panen, jual, dan ganti hari.
// Render dan input hanya membaca/mengubah state lewat fungsi di sini.

function emptyBed() {
  return { crop: null, age: 0, moisture: 55, pest: false };
}

function newGameState(seed) {
  var beds = [];
  for (var i = 0; i < BED_COUNT; i++) beds.push(emptyBed());
  var seeds = {};
  var harvest = {};
  for (var c = 0; c < CROPS.length; c++) {
    seeds[CROPS[c].id] = 0;
    harvest[CROPS[c].id] = 0;
  }
  seeds.tomat = 2;
  seeds.wortel = 2;
  seeds.selada = 1;
  return {
    seed: seed || 1,
    rng: makeRandom(seed || 1),
    day: 1,
    coins: START_COINS,
    beds: beds,
    seeds: seeds,
    harvest: harvest,
    tool: "plant",
    selectedSeed: "tomat",
    seasonHarvests: 0,
    totalHarvests: 0,
    totalEarned: 0,
    lastRain: false,
    message: "Selamat datang di Teras Surya! Pilih benih, lalu klik bedengan.",
    messageTimer: 0,
    showHelp: false,
    showTitle: false,
    gameOver: false,
    dayLog: []
  };
}

function currentSeasonIndex(state) {
  return seasonOf(state.day);
}

function bedStage(state, bed) {
  if (!bed.crop) return 0;
  var crop = cropById(bed.crop);
  var need = growDaysFor(crop, currentSeasonIndex(state));
  var frac = bed.age / need;
  if (frac <= 0) return 1;
  if (frac < 0.4) return 1;
  if (frac < 0.75) return 2;
  if (frac < 1) return 3;
  return 4;
}

function bedIsMature(state, bed) {
  if (!bed.crop) return false;
  var crop = cropById(bed.crop);
  return bed.age >= growDaysFor(crop, currentSeasonIndex(state));
}

function setMessage(state, text) {
  state.message = text;
  state.messageTimer = 240;
}

function plantSeed(state, bedIndex) {
  var bed = state.beds[bedIndex];
  if (bed.crop) { setMessage(state, "Bedengan ini sudah ditanami."); return false; }
  var crop = cropById(state.selectedSeed);
  if (!crop) { setMessage(state, "Pilih benih dulu di panel benih."); return false; }
  if ((state.seeds[crop.id] || 0) <= 0) {
    setMessage(state, "Benih " + crop.name + " habis — beli dulu di toko benih.");
    return false;
  }
  state.seeds[crop.id]--;
  bed.crop = crop.id;
  bed.age = 0;
  bed.pest = false;
  setMessage(state, crop.name + " ditanam. Siram agar tumbuh!");
  return true;
}

function waterBed(state, bedIndex) {
  var bed = state.beds[bedIndex];
  bed.moisture = MOISTURE_MAX;
  if (bed.crop) setMessage(state, "Disiram! Kelembapan bedengan penuh.");
  else setMessage(state, "Tanah dibasahi — siap ditanami.");
  return true;
}

function clearPest(state, bedIndex) {
  var bed = state.beds[bedIndex];
  if (!bed.pest) return false;
  bed.pest = false;
  setMessage(state, "Hama dibersihkan — tanaman bisa tumbuh lagi.");
  return true;
}

function harvestBed(state, bedIndex) {
  var bed = state.beds[bedIndex];
  if (!bed.crop) { setMessage(state, "Tidak ada tanaman di bedengan ini."); return false; }
  if (!bedIsMature(state, bed)) {
    setMessage(state, "Belum matang — tunggu sampai berbintang PANEN!");
    return false;
  }
  var crop = cropById(bed.crop);
  state.harvest[crop.id] = (state.harvest[crop.id] || 0) + 1;
  state.seasonHarvests++;
  state.totalHarvests++;
  bed.crop = null;
  bed.age = 0;
  bed.moisture = 45;
  setMessage(state, crop.name + " dipanen! Panen musim ini: " + state.seasonHarvests + "/" + SEASON_TARGET + ".");
  return true;
}

function buySeed(state, cropId) {
  var crop = cropById(cropId);
  if (!crop) return false;
  if (state.coins < crop.seed) {
    setMessage(state, "Koin kurang untuk benih " + crop.name + " (" + crop.seed + " koin).");
    return false;
  }
  state.coins -= crop.seed;
  state.seeds[crop.id] = (state.seeds[crop.id] || 0) + 1;
  state.selectedSeed = crop.id;
  setMessage(state, "Beli 1 benih " + crop.name + " (" + crop.seed + " koin).");
  return true;
}

function sellAllHarvest(state) {
  var season = currentSeasonIndex(state);
  var count = 0;
  var earned = 0;
  for (var i = 0; i < CROPS.length; i++) {
    var n = state.harvest[CROPS[i].id] || 0;
    if (n > 0) {
      earned += n * sellPriceFor(CROPS[i], season);
      count += n;
      state.harvest[CROPS[i].id] = 0;
    }
  }
  if (count === 0) { setMessage(state, "Belum ada panen untuk dijual."); return 0; }
  state.coins += earned;
  state.totalEarned += earned;
  setMessage(state, "Terjual " + count + " panen, +" + earned + " koin!");
  return earned;
}

function endDay(state) {
  var season = currentSeasonIndex(state);
  var seasonInfo = SEASONS[season];
  var rained = randomChance(state.rng, seasonInfo.rain);
  state.lastRain = rained;
  var events = [];
  for (var i = 0; i < state.beds.length; i++) {
    var bed = state.beds[i];
    if (rained) bed.moisture = MOISTURE_MAX;
    else bed.moisture = Math.max(0, bed.moisture - MOISTURE_DRAIN);
    if (bed.crop && !bed.pest && bed.moisture >= MOISTURE_MIN_GROW) {
      bed.age += 1;
    }
  }
  if (randomChance(state.rng, PEST_CHANCE)) {
    var idx = randomInt(state.rng, 0, state.beds.length - 1);
    if (state.beds[idx].crop) {
      state.beds[idx].pest = true;
      events.push("Hama muncul di bedengan " + (idx + 1) + " — klik untuk membersihkan!");
    }
  }
  state.day += 1;
  if (rained) events.push("Hujan turun semalam — semua bedengan tersiram.");
  if (dayInSeason(state.day) === 1) {
    events.push("Musim baru: " + SEASONS[currentSeasonIndex(state)].name + ". Target panen direset.");
    state.seasonHarvests = 0;
  }
  if (events.length === 0) events.push("Hari " + state.day + " dimulai. Tanamanmu tumbuh semalam.");
  state.dayLog.push({ day: state.day, rain: rained, events: events });
  setMessage(state, events.join(" "));
  if (state.day > SEASON_DAYS * SEASONS.length) state.gameOver = true;
  return events;
}

function harvestCount(state) {
  var total = 0;
  for (var i = 0; i < CROPS.length; i++) total += state.harvest[CROPS[i].id] || 0;
  return total;
}

function seedCount(state) {
  var total = 0;
  for (var i = 0; i < CROPS.length; i++) total += state.seeds[CROPS[i].id] || 0;
  return total;
}

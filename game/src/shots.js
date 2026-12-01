// shots.js — adegan deterministik untuk screenshot (?shot=start|play|end).
// setupGardenShot menerima ui agar alat terpilih di layar mengikuti adegan.
'use strict';

function getCropIds() {
  if (typeof CROPS === 'undefined' || !CROPS) {
    return ['tomat', 'wortel', 'labu', 'stroberi', 'jagung', 'bunga_matahari', 'cabai', 'selada'];
  }
  if (Array.isArray(CROPS)) {
    return CROPS.map(function (c) { return c.id; });
  }
  return Object.keys(CROPS);
}

function resolveCropId(id) {
  if (typeof CROPS === 'undefined' || !CROPS) return id;
  var keys = getCropIds();
  if (keys.indexOf(id) !== -1) return id;
  var norm = String(id).replace(/[_\s-]/g, '').toLowerCase();
  for (var i = 0; i < keys.length; i++) {
    var k = keys[i];
    if (String(k).replace(/[_\s-]/g, '').toLowerCase() === norm) return k;
  }
  if (norm.indexOf('bungamatahari') !== -1 || norm.indexOf('sunflower') !== -1) {
    for (var j = 0; j < keys.length; j++) {
      var kk = String(keys[j]).toLowerCase();
      if (kk.indexOf('matahari') !== -1 || kk.indexOf('sunflower') !== -1) return keys[j];
    }
  }
  return id;
}

function getCropDef(id) {
  if (typeof cropById === 'function') {
    try { return cropById(id); } catch (e) {}
  }
  if (typeof CROPS === 'undefined' || !CROPS) return null;
  if (Array.isArray(CROPS)) {
    for (var i = 0; i < CROPS.length; i++) {
      if (CROPS[i] && CROPS[i].id === id) return CROPS[i];
    }
    return null;
  }
  return CROPS[id] || null;
}

function maxStageFor(id) {
  var c = getCropDef(id);
  if (c) {
    if (typeof c.stages === 'number') return Math.max(0, c.stages - 1);
    if (Array.isArray(c.stages)) return Math.max(0, c.stages.length - 1);
    if (typeof c.maxGrowth === 'number') return c.maxGrowth;
    if (typeof c.growthStages === 'number') return Math.max(0, c.growthStages - 1);
    if (typeof c.stageCount === 'number') return Math.max(0, c.stageCount - 1);
  }
  return 3;
}

function callPlantSeed(state, index, cropId) {
  if (typeof plantSeed !== 'function') return;
  try {
    plantSeed(state, index, cropId);
  } catch (e1) {
    try {
      plantSeed(state, cropId, index);
    } catch (e2) {
      try {
        if (state.plots && state.plots[index]) plantSeed(state, state.plots[index], cropId);
      } catch (e3) {}
    }
  }
}

function resetAllPlots(state, count) {
  count = count || 12;
  if (!Array.isArray(state.plots)) state.plots = [];
  state.plots.length = count;
  for (var i = 0; i < count; i++) {
    if (!state.plots[i] || typeof state.plots[i] !== 'object') state.plots[i] = {};
    var p = state.plots[i];
    p.cropId = null;
    p.crop = null;
    p.growth = 0;
    p.stage = 0;
    p.moisture = 0;
    p.water = 0;
    p.watered = false;
  }
}

function setPlotState(state, index, cropId, stage, moisture) {
  if (!state.plots[index] || typeof state.plots[index] !== 'object') {
    state.plots[index] = {};
  }
  var plot = state.plots[index];

  if (cropId) {
    cropId = resolveCropId(cropId);
    callPlantSeed(state, index, cropId);
    plot = state.plots[index] || plot;
    var maxStage = maxStageFor(cropId);
    var effDays = (typeof effectiveGrowDays === 'function')
      ? effectiveGrowDays(getCropDef(cropId), state.day)
      : maxStage;
    if (!isFinite(effDays) || effDays < 1) effDays = Math.max(1, maxStage);
    var growthVal;
    if (stage === 'matang' || stage === 'full' || stage === 'penuh' || stage === 4) {
      growthVal = effDays;
    } else if (stage === 'kecambah' || stage === 'sprout') {
      growthVal = 0;
    } else if (typeof stage === 'number') {
      // Petakan nomor tahap 1..3 ke pertumbuhan agar growthStage() membaca tahap yang sama:
      // tahap 1 -> rasio ~1/6, tahap 2 -> ~1/2, tahap 3 -> ~5/6 dari hari tumbuh efektif.
      growthVal = Math.floor(effDays * (stage - 0.5) / 3);
      if (growthVal >= effDays) growthVal = effDays - 1;
    } else {
      growthVal = effDays;
    }
    if (growthVal > effDays) growthVal = effDays;
    if (growthVal < 0) growthVal = 0;
    plot.cropId = cropId;
    plot.crop = cropId;
    plot.growth = growthVal;
    plot.stage = growthVal;
    plot.moisture = moisture;
    plot.water = moisture;
    plot.watered = moisture >= 50;
  } else {
    plot.cropId = null;
    plot.crop = null;
    plot.growth = 0;
    plot.stage = 0;
    plot.moisture = moisture || 0;
    plot.water = plot.moisture;
    plot.watered = false;
  }
}

function setAllSeeds(state, count) {
  state.seeds = {};
  var ids = getCropIds();
  for (var i = 0; i < ids.length; i++) {
    state.seeds[ids[i]] = count;
  }
}

function applySpecToObject(state, key, spec) {
  var obj = {};
  for (var k in spec) {
    if (Object.prototype.hasOwnProperty.call(spec, k)) {
      obj[resolveCropId(k)] = spec[k];
    }
  }
  state[key] = obj;
}

function setupGardenShot(state, shotName, ui) {
  if (!state) state = {};
  if (!state.plots) state.plots = [];
  if (!state.seeds) state.seeds = {};
  if (!state.harvest) state.harvest = {};

  var shot = shotName;
  if (shot !== 'start' && shot !== 'play' && shot !== 'end') shot = 'play';

  if (shot === 'start') {
    resetAllPlots(state, 12);
    state.day = 1;
    setAllSeeds(state, 2);
    state.coins = 60;
    state.weather = 'cerah';
    state.message = 'Selamat datang di Teras Surya!';
    return state;
  }

  if (shot === 'play') {
    state.day = 14;
    resetAllPlots(state, 12);
    setAllSeeds(state, 99);

    var playSpec = [
      { i: 0, crop: 'tomat', stage: 'matang', moisture: 100 },
      { i: 1, crop: 'tomat', stage: 3, moisture: 50 },
      { i: 2, crop: 'wortel', stage: 2, moisture: 20 },
      { i: 3, crop: 'wortel', stage: 'kecambah', moisture: 100 },
      { i: 4, crop: 'labu', stage: 3, moisture: 50 },
      { i: 5, crop: 'stroberi', stage: 'matang', moisture: 100 },
      { i: 6, crop: 'jagung', stage: 2, moisture: 20 },
      { i: 7, crop: 'bunga_matahari', stage: 3, moisture: 50 },
      { i: 8, crop: 'cabai', stage: 1, moisture: 20 },
      { i: 9, crop: 'selada', stage: 'matang', moisture: 100 },
      { i: 10, crop: 'tomat', stage: 2, moisture: 50 },
      { i: 11, crop: null, stage: 0, moisture: 20 }
    ];

    for (var i = 0; i < playSpec.length; i++) {
      var s = playSpec[i];
      setPlotState(state, s.i, s.crop, s.stage, s.moisture);
    }

    applySpecToObject(state, 'seeds', {
      tomat: 3,
      wortel: 2,
      labu: 1,
      stroberi: 2,
      jagung: 2,
      bunga_matahari: 3,
      cabai: 1,
      selada: 4
    });
    applySpecToObject(state, 'harvest', {
      tomat: 2,
      wortel: 3,
      selada: 1
    });
    state.coins = 84;
    state.harvestedThisSeason = 6;
    state.weather = 'cerah';
    state.message = 'Bedengan subur! Siram yang kering, panen yang matang.';
    state.selectedTool = 'siram';
    state.selectedCropId = 'tomat';
    if (ui) { ui.selectedTool = 'siram'; ui.selectedCropId = 'tomat'; }
    // Variasi kecil berdasarkan seed agar tiap seed memberi gambar berbeda:
    // satu bedengan acak terserang hama, satu bedengan acak lebih kering.
    var pestPlot = randomInt(state.rng, 0, 10);
    if (state.plots[pestPlot] && state.plots[pestPlot].cropId) state.plots[pestPlot].pest = true;
    var dryPlot = randomInt(state.rng, 0, 11);
    if (state.plots[dryPlot]) state.plots[dryPlot].moisture = 10;
    return state;
  }

  if (shot === 'end') {
    state.day = 28;
    resetAllPlots(state, 12);
    setAllSeeds(state, 99);

    var endSpec = [
      { i: 0, crop: 'labu', stage: 'matang', moisture: 100 },
      { i: 1, crop: 'stroberi', stage: 'matang', moisture: 100 },
      { i: 2, crop: 'tomat', stage: 'matang', moisture: 100 }
    ];

    for (var j = 0; j < endSpec.length; j++) {
      var e = endSpec[j];
      setPlotState(state, e.i, e.crop, e.stage, e.moisture);
    }

    applySpecToObject(state, 'seeds', {
      tomat: 0,
      wortel: 0,
      labu: 0,
      stroberi: 0,
      jagung: 0,
      bunga_matahari: 0,
      cabai: 0,
      selada: 0
    });
    applySpecToObject(state, 'harvest', {
      tomat: 5,
      wortel: 4,
      labu: 2,
      stroberi: 3,
      jagung: 2,
      selada: 4
    });
    state.coins = 132;
    state.harvestedThisSeason = 20;
    state.weather = 'berawan';
    state.message = 'Musim Semi selesai! Target panen tercapai — jual panenmu!';
    state.selectedTool = 'panen';
    if (ui) { ui.selectedTool = 'panen'; ui.selectedCropId = 'stroberi'; }
    return state;
  }
}

function shotTitle(state, shotName) {
  if (shotName === 'start') return 'TERAS SURYA — Awal Musim';
  if (shotName === 'end') return 'TERAS SURYA — Panen Akhir Musim';
  return 'TERAS SURYA — Kebun di Hari ke-14';
}

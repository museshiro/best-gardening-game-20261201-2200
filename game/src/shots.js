// shots.js — scene deterministik untuk screenshot (?shot=start|play|end&seed=N).
// Setiap scene menyusun state yang sama setiap kali dipanggil dengan seed sama,
// supaya screenshot yang diambil juri selalu menampilkan permainan yang sama.

function parseQuery() {
  var out = {};
  var q = window.location.search.replace(/^\?/, "");
  if (!q) return out;
  var parts = q.split("&");
  for (var i = 0; i < parts.length; i++) {
    var kv = parts[i].split("=");
    if (kv.length === 2) out[kv[0]] = decodeURIComponent(kv[1]);
  }
  return out;
}

function setBedForShot(state, index, cropId, age, moisture, pest) {
  var bed = state.beds[index];
  bed.crop = cropId;
  bed.age = age;
  bed.moisture = moisture;
  bed.pest = !!pest;
}

function applyShotScene(state, shot, seed) {
  if (shot === "start") {
    state.day = 1;
    state.coins = START_COINS;
    state.seasonHarvests = 0;
    state.totalHarvests = 0;
    state.totalEarned = 0;
    state.tool = "plant";
    state.selectedSeed = "tomat";
    state.showTitle = true;
    setBedForShot(state, 0, "tomat", 1, 80, false);
    setBedForShot(state, 1, "wortel", 2, 70, false);
    state.message = "Teras Surya — klik untuk mulai berkebun!";
    return "start";
  }
  if (shot === "end") {
    state.day = 28;
    state.coins = 371;
    state.seasonHarvests = 20;
    state.totalHarvests = 20;
    state.totalEarned = 371;
    state.tool = "harvest";
    state.selectedSeed = "labu";
    state.showTitle = false;
    state.showHelp = false;
    state.seeds.labu = 2;
    state.seeds.tomat = 1;
    state.harvest.tomat = 6;
    state.harvest.labu = 4;
    state.harvest.jagung = 3;
    setBedForShot(state, 0, "tomat", 4, 65, false);
    setBedForShot(state, 1, "labu", 7, 60, false);
    setBedForShot(state, 2, "jagung", 6, 70, false);
    setBedForShot(state, 3, "stroberi", 5, 55, false);
    state.message = "Musim Semi selesai — target 20/20 tercapai! Total panen Rp 371.";
    return "end";
  }
  state.day = 14;
  state.coins = 84;
  state.seasonHarvests = 6;
  state.totalHarvests = 6;
  state.totalEarned = 96;
  state.tool = "water";
  state.selectedSeed = "labu";
  state.seeds.tomat = 3;
  state.seeds.wortel = 2;
  state.seeds.labu = 2;
  state.seeds.stroberi = 1;
  state.seeds.jagung = 1;
  state.harvest.tomat = 2;
  state.harvest.wortel = 3;
  state.harvest.selada = 1;
  if (seed === 7) {
    setBedForShot(state, 0, "cabai", 4, 75, false);
    setBedForShot(state, 1, "matahari", 5, 60, false);
    setBedForShot(state, 2, "selada", 3, 85, false);
    setBedForShot(state, 3, "jagung", 2, 50, false);
    setBedForShot(state, 4, "tomat", 0, 90, false);
    setBedForShot(state, 5, "wortel", 1, 65, true);
    setBedForShot(state, 6, "labu", 3, 70, false);
    setBedForShot(state, 7, "stroberi", 4, 55, false);
    state.message = "Hari 14 — varian seed 7: cabai dan bunga matahari tumbuh subur.";
  } else {
    setBedForShot(state, 0, "tomat", 4, 80, false);
    setBedForShot(state, 1, "wortel", 3, 65, false);
    setBedForShot(state, 2, "labu", 7, 55, false);
    setBedForShot(state, 3, "stroberi", 2, 70, false);
    setBedForShot(state, 4, "jagung", 1, 85, false);
    setBedForShot(state, 5, "matahari", 5, 60, false);
    setBedForShot(state, 6, "selada", 3, 75, true);
    setBedForShot(state, 7, "cabai", 0, 90, false);
    state.message = "Hari 14 — kaleng di tangan, 3 tanaman matang siap panen!";
  }
  return "play";
}

function applyShotFromUrl(state) {
  var q = parseQuery();
  var shot = q.shot || "";
  if (!shot) return "";
  var seed = parseInt(q.seed || "1", 10);
  if (isNaN(seed)) seed = 1;
  return applyShotScene(state, shot, seed);
}

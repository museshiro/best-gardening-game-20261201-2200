// random.js — RNG deterministik kecil (mulberry32) untuk Teras Surya.
// Satu-satunya sumber acak permainan: hujan, hama, dan variasi tampilan.
// Seed yang sama selalu memberi urutan angka yang sama.

function makeRandom(seed) {
  var s = (seed >>> 0) || 1;
  return function nextRandom() {
    s = (s + 0x6D2B79F5) >>> 0;
    var t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function randomInt(rng, min, max) {
  return min + Math.floor(rng() * (max - min + 1));
}

function randomPick(rng, list) {
  return list[Math.floor(rng() * list.length)];
}

function randomChance(rng, probability) {
  return rng() < probability;
}

function randomRange(rng, min, max) {
  return min + rng() * (max - min);
}

function shuffleCopy(rng, list) {
  var copy = list.slice();
  for (var i = copy.length - 1; i > 0; i--) {
    var j = Math.floor(rng() * (i + 1));
    var tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

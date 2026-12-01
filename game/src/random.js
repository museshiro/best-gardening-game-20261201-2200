// RNG deterministik (mulberry32): seed sama selalu memberi cuaca + hama yang sama.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeedFromString(text) {
  const str = String(text);
  let hash = 5381 >>> 0;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash + str.charCodeAt(i)) >>> 0;
  }
  return hash >>> 0;
}

function makeSeededRandom(seed) {
  let numericSeed;
  if (typeof seed === "string") {
    numericSeed = hashSeedFromString(seed);
  } else if (typeof seed === "number" && isFinite(seed)) {
    numericSeed = seed >>> 0;
  } else {
    numericSeed = hashSeedFromString(String(seed));
  }
  return mulberry32(numericSeed);
}

function pickRandom(rng, list) {
  if (!Array.isArray(list) || list.length === 0) {
    return undefined;
  }
  const index = Math.floor(rng() * list.length);
  return list[index < 0 ? 0 : index >= list.length ? list.length - 1 : index];
}

function randomInt(rng, min, max) {
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  if (hi < lo) {
    return lo;
  }
  return lo + Math.floor(rng() * (hi - lo + 1));
}

function randomChance(rng, probability) {
  const p = Math.max(0, Math.min(1, probability));
  return rng() < p;
}

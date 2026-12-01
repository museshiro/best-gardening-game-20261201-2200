// input.js — mouse dan keyboard Teras Surya.
// Mengubah klik/ketikan menjadi panggilan ke state.js; tidak menggambar apa pun.
// Semua hit-area dihitung dari konstanta layout yang sama dengan render.js.

var LAYOUT = {
  gardenX: 24, gardenY: 132, bedW: 158, bedH: 108, bedGapX: 14, bedGapY: 12,
  seedPanelX: 24, seedPanelY: 500, seedW: 158, seedH: 62, seedGap: 14,
  harvestX: 700, harvestY: 500, harvestW: 556, harvestH: 62,
  toolX: 700, toolY: 132, toolW: 178, toolH: 44,
  endDayX: 1060, endDayY: 572, endDayW: 196, endDayH: 48,
  sellX: 1060, sellY: 628, sellW: 196, sellH: 34,
  calendarX: 700, calendarY: 200, cellW: 38, cellH: 26
};

function pointIn(x, y, rx, ry, rw, rh) {
  return x >= rx && x < rx + rw && y >= ry && y < ry + rh;
}

function bedAt(x, y) {
  for (var r = 0; r < BEDS_ROWS; r++) {
    for (var c = 0; c < BEDS_COLS; c++) {
      var bx = LAYOUT.gardenX + c * (LAYOUT.bedW + LAYOUT.bedGapX);
      var by = LAYOUT.gardenY + r * (LAYOUT.bedH + LAYOUT.bedGapY);
      if (pointIn(x, y, bx, by, LAYOUT.bedW, LAYOUT.bedH)) return r * BEDS_COLS + c;
    }
  }
  return -1;
}

function seedSlotAt(x, y) {
  for (var i = 0; i < CROPS.length; i++) {
    var col = i % 4;
    var row = Math.floor(i / 4);
    var sx = LAYOUT.seedPanelX + col * (LAYOUT.seedW + LAYOUT.seedGap);
    var sy = LAYOUT.seedPanelY + row * (LAYOUT.seedH + 8);
    if (pointIn(x, y, sx, sy, LAYOUT.seedW, LAYOUT.seedH)) return i;
  }
  return -1;
}

function toolAt(x, y) {
  for (var i = 0; i < TOOLS.length; i++) {
    var tx = LAYOUT.toolX + i * (LAYOUT.toolW + 8);
    if (pointIn(x, y, tx, LAYOUT.toolY, LAYOUT.toolW, LAYOUT.toolH)) return i;
  }
  return -1;
}

function handleCanvasClick(state, x, y) {
  if (state.showTitle) { state.showTitle = false; return true; }
  if (state.showHelp) { state.showHelp = false; return true; }
  if (state.gameOver) return true;
  var bed = bedAt(x, y);
  if (bed >= 0) {
    var b = state.beds[bed];
    if (b.pest) { clearPest(state, bed); return true; }
    if (state.tool === "plant") return plantSeed(state, bed);
    if (state.tool === "water") return waterBed(state, bed);
    if (state.tool === "harvest") return harvestBed(state, bed);
    return true;
  }
  var tool = toolAt(x, y);
  if (tool >= 0) {
    state.tool = TOOLS[tool].id;
    setMessage(state, "Alat: " + TOOLS[tool].label + " — " + TOOLS[tool].hint + ".");
    return true;
  }
  var slot = seedSlotAt(x, y);
  if (slot >= 0) {
    var crop = CROPS[slot];
    if (state.seeds[crop.id] > 0) {
      state.selectedSeed = crop.id;
      state.tool = "plant";
      setMessage(state, crop.name + " dipilih. Klik bedengan kosong untuk menanam.");
    } else {
      buySeed(state, crop.id);
    }
    return true;
  }
  if (pointIn(x, y, LAYOUT.endDayX, LAYOUT.endDayY, LAYOUT.endDayW, LAYOUT.endDayH)) {
    endDay(state);
    return true;
  }
  if (pointIn(x, y, LAYOUT.sellX, LAYOUT.sellY, LAYOUT.sellW, LAYOUT.sellH)) {
    sellAllHarvest(state);
    return true;
  }
  return false;
}

function handleKey(state, key) {
  if (key === "Escape") {
    state.showHelp = !state.showHelp;
    return true;
  }
  if (state.showHelp || state.showTitle) {
    state.showHelp = false;
    state.showTitle = false;
    return true;
  }
  if (key === "1" || key === "2" || key === "3") {
    state.tool = TOOLS[Number(key) - 1].id;
    setMessage(state, "Alat: " + TOOLS[Number(key) - 1].label + ".");
    return true;
  }
  if (key === " " || key === "Spacebar") { endDay(state); return true; }
  if (key === "s" || key === "S") { sellAllHarvest(state); return true; }
  return false;
}

function canvasPosition(canvas, clientX, clientY) {
  var rect = canvas.getBoundingClientRect();
  return {
    x: (clientX - rect.left) * (CANVAS_W / rect.width),
    y: (clientY - rect.top) * (CANVAS_H / rect.height)
  };
}

function attachInput(canvas, state, mouse) {
  canvas.addEventListener("click", function (ev) {
    var p = canvasPosition(canvas, ev.clientX, ev.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
    handleCanvasClick(state, p.x, p.y);
  });
  canvas.addEventListener("mousemove", function (ev) {
    var p = canvasPosition(canvas, ev.clientX, ev.clientY);
    mouse.x = p.x;
    mouse.y = p.y;
  });
  window.addEventListener("keydown", function (ev) {
    if (ev.key === " ") ev.preventDefault();
    handleKey(state, ev.key);
  });
}

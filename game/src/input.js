// input.js — mouse + keyboard untuk Teras Surya. Tombol BELI dicek sebelum baris benih
// karena tombol itu berada di atas barisnya.
function pointInRect(px, py, rect) {
  if (!rect) return false;
  return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
}

function handleGardenClick(state, ui, px, py) {
  if (typeof gardenLayout !== "function") return false;
  var layout;
  try { layout = gardenLayout(); } catch (e) { return false; }
  if (!layout) return false;

  if (Array.isArray(layout.plots)) {
    for (var i = 0; i < layout.plots.length; i++) {
      var pr = layout.plots[i];
      if (!pointInRect(px, py, pr)) continue;
      var plot = (state && state.plots) ? state.plots[i] : null;
      if (plot && plot.pest) {
        if (typeof clearPest === "function") clearPest(state, i);
        return true;
      }
      break;
    }
  }

  if (Array.isArray(layout.toolButtons)) {
    for (var a = 0; a < layout.toolButtons.length; a++) {
      if (pointInRect(px, py, layout.toolButtons[a])) {
        ui.selectedTool = layout.toolButtons[a].tool;
        return true;
      }
    }
  }

  if (Array.isArray(layout.buyButtons)) {
    for (var c = 0; c < layout.buyButtons.length; c++) {
      if (pointInRect(px, py, layout.buyButtons[c])) {
        if (typeof buySeeds === "function") buySeeds(state, layout.buyButtons[c].cropId, 1);
        return true;
      }
    }
  }

  if (Array.isArray(layout.seedRows)) {
    for (var b = 0; b < layout.seedRows.length; b++) {
      if (pointInRect(px, py, layout.seedRows[b])) {
        ui.selectedCropId = layout.seedRows[b].cropId;
        ui.selectedTool = "tanam";
        return true;
      }
    }
  }

  if (layout.endDayButton && pointInRect(px, py, layout.endDayButton)) {
    if (typeof advanceGardenDay === "function") {
      advanceGardenDay(state);
      ui.flash = "Hari " + resolveDayLabel(state);
    }
    return true;
  }

  if (layout.sellButton && pointInRect(px, py, layout.sellButton)) {
    if (typeof sellHarvest === "function") sellHarvest(state);
    return true;
  }

  if (Array.isArray(layout.plots)) {
    for (var d = 0; d < layout.plots.length; d++) {
      if (!pointInRect(px, py, layout.plots[d])) continue;
      if (ui.selectedTool === "tanam") {
        if (typeof plantSeed === "function") plantSeed(state, d, ui.selectedCropId);
      } else if (ui.selectedTool === "siram") {
        if (typeof waterPlot === "function") waterPlot(state, d);
      } else if (ui.selectedTool === "panen") {
        if (typeof harvestPlot === "function") harvestPlot(state, d);
      }
      return true;
    }
  }

  return false;
}

function resolveDayLabel(state) {
  try {
    if (typeof seasonOfDay === "function") {
      var sd = seasonOfDay(state);
      if (typeof sd === "number") return sd;
      if (sd && typeof sd === "object") {
        if (sd.day != null) return sd.day;
        if (sd.dayNumber != null) return sd.dayNumber;
      }
    }
  } catch (e) { /* ignore */ }
  if (state && state.day != null) return state.day;
  if (state && state.gardenDay != null) return state.gardenDay;
  return "?";
}

function handleGardenKey(state, ui, key) {
  if (key === "1") { ui.selectedTool = "tanam"; return true; }
  if (key === "2") { ui.selectedTool = "siram"; return true; }
  if (key === "3") { ui.selectedTool = "panen"; return true; }

  if (key === " " || key === "Spacebar" || key === "Enter") {
    if (typeof advanceGardenDay === "function") {
      advanceGardenDay(state);
      ui.flash = "Hari " + resolveDayLabel(state);
    }
    return true;
  }

  if (key === "s" || key === "S") {
    if (typeof sellHarvest === "function") sellHarvest(state);
    return true;
  }

  if (key === "ArrowUp" || key === "ArrowDown") {
    if (typeof CROPS === "undefined" || !CROPS) return false;
    var ids;
    if (Array.isArray(CROPS)) {
      ids = CROPS.map(function (c) { return c && c.id; }).filter(Boolean);
    } else {
      ids = Object.keys(CROPS);
    }
    if (!ids.length) return false;
    var idx = ids.indexOf(ui.selectedCropId);
    if (idx < 0) idx = 0;
    var delta = (key === "ArrowDown") ? 1 : -1;
    idx = (idx + delta + ids.length) % ids.length;
    ui.selectedCropId = ids[idx];
    return true;
  }

  if (key === "Escape") {
    ui.showHelp = !ui.showHelp;
    return true;
  }

  return false;
}

function attachGardenInput(canvas, state, ui) {
  function toCanvasCoords(e) {
    var rect = canvas.getBoundingClientRect();
    var scaleX = rect.width ? (canvas.width / rect.width) : 1;
    var scaleY = rect.height ? (canvas.height / rect.height) : 1;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  }

  function onClick(e) {
    var p = toCanvasCoords(e);
    handleGardenClick(state, ui, p.x, p.y);
  }

  function onMove(e) {
    var p = toCanvasCoords(e);
    ui.mouseX = p.x;
    ui.mouseY = p.y;
    ui.hoverPlot = -1;
    if (typeof gardenLayout === "function") {
      var layout;
      try { layout = gardenLayout(); } catch (err) { layout = null; }
      if (layout && Array.isArray(layout.plots)) {
        for (var i = 0; i < layout.plots.length; i++) {
          if (pointInRect(p.x, p.y, layout.plots[i])) {
            ui.hoverPlot = i;
            break;
          }
        }
      }
    }
  }

  function onKeyDown(e) {
    var key = e.key;
    if (key === " " || key === "Spacebar") {
      try { e.preventDefault(); } catch (err) { /* ignore */ }
    }
    handleGardenKey(state, ui, key);
  }

  canvas.addEventListener("click", onClick);
  canvas.addEventListener("mousemove", onMove);
  window.addEventListener("keydown", onKeyDown);

  return function detach() {
    canvas.removeEventListener("click", onClick);
    canvas.removeEventListener("mousemove", onMove);
    window.removeEventListener("keydown", onKeyDown);
  };
}

function createGardenUI() {
  return {
    selectedCropId: "tomat",
    selectedTool: "siram",
    mouseX: 640,
    mouseY: 360,
    hoverPlot: -1,
    showHelp: false,
    flash: ""
  };
}

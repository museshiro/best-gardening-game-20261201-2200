function gardenLayout() {
  var plots = [];
  var BED_W = 200, BED_H = 150, GAP = 12;
  var ORIGIN_X = 216, ORIGIN_Y = 76;

  for (var r = 0; r < GRID_ROWS; r++) {
    for (var c = 0; c < GRID_COLS; c++) {
      plots.push({
        x: ORIGIN_X + c * (BED_W + GAP),
        y: ORIGIN_Y + r * (BED_H + GAP),
        w: BED_W,
        h: BED_H
      });
    }
  }

  var cropKeys = CROPS.map(function (c) { return c.id; });
  var seedRows = [];
  var buyButtons = [];
  for (var i = 0; i < 8; i++) {
    var ry = 96 + i * 58;
    var cropId = cropKeys[i];
    seedRows.push({ x: 8, y: ry, w: 188, h: 58, cropId: cropId });
    buyButtons.push({ x: 148, y: ry + 14, w: 44, h: 30, cropId: cropId });
  }

  var toolButtons = [];
  var toolList = ["tanam", "siram", "panen"];
  for (var t = 0; t < toolList.length; t++) {
    toolButtons.push({
      x: 1088,
      y: 96 + t * 64,
      w: 176,
      h: 56,
      tool: toolList[t]
    });
  }

  var endDayButton = { x: 1050, y: 8, w: 120, h: 40 };
  var sellButton = { x: 1180, y: 8, w: 88, h: 40 };

  return {
    plots: plots,
    seedRows: seedRows,
    toolButtons: toolButtons,
    endDayButton: endDayButton,
    sellButton: sellButton,
    buyButtons: buyButtons
  };
}

function drawPlant(ctx, crop, stage, cx, cy, scale) {
  var s = scale || 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);

  if (stage <= 0) {
    ctx.fillStyle = "#5a3a1a";
    ctx.beginPath();
    ctx.arc(-4, 2, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(5, 3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (!crop) {
    ctx.restore();
    return;
  }

  var leafCol = crop.leafColor || (PALETTE.leaf || "#4caf50");
  var stemCol = crop.stemColor || (PALETTE.stem || "#3d8b3d");
  var accent = crop.accent || (PALETTE.accent || "#ff8f3a");
  var fruit = crop.fruitColor || "#e53935";

  if (stage === 1) {
    ctx.strokeStyle = stemCol;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -4);
    ctx.stroke();
    ctx.fillStyle = leafCol;
    ctx.beginPath();
    ctx.ellipse(-6, -4, 6, 3, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(6, -6, 6, 3, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  if (stage === 2) {
    ctx.strokeStyle = stemCol;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 8);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.fillStyle = leafCol;
    var l2 = [[-8, -2, -0.6], [8, -7, 0.6], [0, -16, 0]];
    for (var a = 0; a < l2.length; a++) {
      ctx.save();
      ctx.translate(l2[a][0], l2[a][1]);
      ctx.rotate(l2[a][2]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 7, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
    return;
  }

  if (stage === 3) {
    ctx.strokeStyle = stemCol;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -22);
    ctx.stroke();
    ctx.fillStyle = leafCol;
    var l3 = [[-12, 0, -0.7], [12, -8, 0.7], [-10, -16, -0.5], [10, -18, 0.5]];
    for (var b = 0; b < l3.length; b++) {
      ctx.save();
      ctx.translate(l3[b][0], l3[b][1]);
      ctx.rotate(l3[b][2]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(0, -26, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
    return;
  }

  // Stage 4 - mature plant by shape
  ctx.strokeStyle = stemCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -20);
  ctx.stroke();

  ctx.fillStyle = leafCol;
  var l4 = [[-13, 2, -0.7], [13, -4, 0.7], [-11, -12, -0.5], [11, -14, 0.5]];
  for (var d = 0; d < l4.length; d++) {
    ctx.save();
    ctx.translate(l4[d][0], l4[d][1]);
    ctx.rotate(l4[d][2]);
    ctx.beginPath();
    ctx.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  var shape = crop.shape || "round";

  if (shape === "round") {
    var rr = [[-11, -14], [11, -14], [0, -27]];
    for (var e = 0; e < rr.length; e++) {
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.arc(rr[e][0], rr[e][1], 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else if (shape === "root") {
    ctx.fillStyle = leafCol;
    var lr = [[-10, -6, -0.5], [10, -6, 0.5], [0, -14, 0]];
    for (var f = 0; f < lr.length; f++) {
      ctx.save();
      ctx.translate(lr[f][0], lr[f][1]);
      ctx.rotate(lr[f][2]);
      ctx.beginPath();
      ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(7, 14);
    ctx.lineTo(-7, 14);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.2)";
    ctx.lineWidth = 1;
    ctx.stroke();
  } else if (shape === "berry") {
    var bp = [[-10, -4], [10, -4], [0, -14], [-6, -24], [6, -24]];
    for (var g = 0; g < bp.length; g++) {
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.arc(bp[g][0], bp[g][1], 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.2)";
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  } else if (shape === "stalk") {
    ctx.strokeStyle = stemCol;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.lineTo(0, -40);
    ctx.stroke();
    ctx.fillStyle = fruit;
    ctx.beginPath();
    ctx.ellipse(0, -28, 7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = leafCol;
    ctx.beginPath();
    ctx.moveTo(-6, -20);
    ctx.lineTo(-15, -8);
    ctx.lineTo(-4, -4);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(6, -20);
    ctx.lineTo(15, -8);
    ctx.lineTo(4, -4);
    ctx.closePath();
    ctx.fill();
  } else if (shape === "flower") {
    for (var p = 0; p < 8; p++) {
      var ang = (p / 8) * Math.PI * 2;
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.ellipse(Math.cos(ang) * 10, -22 + Math.sin(ang) * 10, 7, 3.5, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#7a4a1a";
    ctx.beginPath();
    ctx.arc(0, -22, 5, 0, Math.PI * 2);
    ctx.fill();
  } else if (shape === "pod") {
    var pods = [[-10, -8, -0.4], [10, -8, 0.4], [0, -22, 0]];
    for (var k = 0; k < pods.length; k++) {
      ctx.save();
      ctx.translate(pods[k][0], pods[k][1]);
      ctx.rotate(pods[k][2]);
      ctx.fillStyle = fruit;
      ctx.beginPath();
      ctx.ellipse(0, 0, 12, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.18)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }
  } else if (shape === "leaf") {
    var layers = [[16, leafCol], [12, "#8bd96b"], [8, "#b4e88f"]];
    for (var m = 0; m < layers.length; m++) {
      ctx.fillStyle = layers[m][1];
      ctx.beginPath();
      ctx.arc(0, -10, layers[m][0], 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(0,0,0,0.15)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, -10, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale) {
  var s = scale || 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);

  var waterCol = PALETTE.water || "#3a8fd6";
  var waterLight = "#7fc6f2";

  // body
  ctx.fillStyle = waterCol;
  ctx.beginPath();
  ctx.rect(-14, -8, 28, 20);
  ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.28)";
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // highlight stripe
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(-12, -6, 24, 3);

  // handle
  ctx.strokeStyle = waterCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -8, 9, Math.PI, Math.PI * 2);
  ctx.stroke();

  // spout
  ctx.strokeStyle = waterCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, 4);
  ctx.lineTo(-28, -6);
  ctx.stroke();

  // nozzle
  ctx.fillStyle = waterCol;
  ctx.beginPath();
  ctx.arc(-28, -6, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // drops
  if (s >= 1) {
    ctx.fillStyle = waterLight;
    for (var i = 0; i < 3; i++) {
      var dx = -31 - i * 2;
      var dy = 2 + i * 5;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 3);
      ctx.quadraticCurveTo(dx + 2.5, dy, dx, dy + 2.5);
      ctx.quadraticCurveTo(dx - 2.5, dy, dx, dy - 3);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawPlot(ctx, plot, rect, day, hover) {
  var x = rect.x, y = rect.y, w = rect.w, h = rect.h;
  var wood = PALETTE.bedWood || "#8a5a2b";
  var pad = 10;
  var sx = x + pad;
  var sy = y + pad;
  var sw = w - pad * 2;
  var sh = h - pad * 2 - 14;
  var moisture = plot.moisture || 0;
  var mature = false;
  var crop = null;
  var stage = 0;

  if (plot.cropId) {
    crop = cropById(plot.cropId);
    if (crop) {
      mature = isPlotMature(plot, day);
      stage = mature ? 4 : growthStage(plot, day);
    }
  }

  // shadow
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.18)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;

  // wooden frame
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.restore();

  // inner frame edge (darker)
  ctx.strokeStyle = "rgba(0,0,0,0.25)";
  ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);

  // wood grain lines
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 1;
  for (var g = 1; g <= 3; g++) {
    ctx.beginPath();
    ctx.moveTo(x + 4, y + g * (h / 4));
    ctx.lineTo(x + w - 4, y + g * (h / 4));
    ctx.stroke();
  }

  // soil color by moisture
  var soilCol = PALETTE.soil || "#7a5a3a";
  if (moisture < 30) soilCol = "#5a3a1a";
  else if (moisture >= 70) soilCol = "#3d2614";

  ctx.fillStyle = soilCol;
  ctx.beginPath();
  ctx.rect(sx, sy, sw, sh);
  ctx.fill();

  // soil furrow lines
  ctx.strokeStyle = "rgba(0,0,0,0.15)";
  ctx.lineWidth = 1;
  for (var f = 1; f <= 4; f++) {
    var fy = sy + f * (sh / 5);
    ctx.beginPath();
    ctx.moveTo(sx + 6, fy);
    ctx.lineTo(sx + sw - 6, fy);
    ctx.stroke();
  }

  // light highlight if wet
  if (moisture >= 70) {
    ctx.fillStyle = "rgba(80,150,220,0.15)";
    ctx.fillRect(sx, sy, sw, sh);
  }

  // plant
  if (crop) {
    drawPlant(ctx, crop, stage, x + w / 2, sy + sh / 2 + 10, 1.15);
  }

  // pest marker
  if (plot.pest) {
    ctx.fillStyle = "#111";
    for (var p = 0; p < 3; p++) {
      ctx.beginPath();
      ctx.arc(sx + 20 + p * 14, sy + 16, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = "#d32f2f";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("HAMA!", sx + 8, sy + 38);
  }

  // mature indicator
  if (mature) {
    ctx.fillStyle = "#ffd54f";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "right";
    ctx.textBaseline = "alphabetic";
    ctx.fillText("PANEN!", x + w - 10, y + 22);

    // star
    var starCx = x + w - 22;
    var starCy = y + 38;
    var rO = 9, rI = 4;
    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    for (var i = 0; i < 10; i++) {
      var rad = (i % 2 === 0) ? rO : rI;
      var ang = -Math.PI / 2 + i * Math.PI / 5;
      var px = starCx + Math.cos(ang) * rad;
      var py = starCy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(120,80,0,0.6)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // crop name text
  if (crop) {
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "11px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.fillText(crop.name || "", x + w / 2, y + h - 24);
  }

  // moisture bar
  var barY = y + h - 14;
  var barH = 6;
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  ctx.fillRect(sx, barY, sw, barH);
  var mNorm = Math.max(0, Math.min(100, moisture)) / 100;
  var mCol = PALETTE.water || "#3a8fd6";
  if (moisture < 30) mCol = "#c96a3a";
  ctx.fillStyle = mCol;
  ctx.fillRect(sx, barY, sw * mNorm, barH);
  ctx.strokeStyle = "rgba(0,0,0,0.3)";
  ctx.lineWidth = 1;
  ctx.strokeRect(sx + 0.5, barY + 0.5, sw - 1, barH - 1);

  // hover highlight
  if (hover) {
    ctx.strokeStyle = "rgba(255,213,79,0.35)";
    ctx.lineWidth = 7;
    ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
    ctx.strokeStyle = "#ffd54f";
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3);
  }
}
function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = "#2f4a2f";
  ctx.fillRect(0, 0, CANVAS_WIDTH, 56);

  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("TERAS SURYA", 16, 28);

  const coinX = 330, coinY = 28;
  ctx.beginPath();
  ctx.arc(coinX, coinY, 12, 0, Math.PI * 2);
  ctx.fillStyle = "#f2c744";
  ctx.fill();
  ctx.strokeStyle = "#8a6b1f";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px sans-serif";
  ctx.fillText("Koin: " + (state.coins || 0), coinX + 20, coinY + 1);

  const day = dayInSeason(state.day);
  const season = seasonOfDay(state.day);
  const seasonName = (season && season.name) || "";
  const weather = state.weather || "Cerah";
  ctx.textAlign = "center";
  ctx.font = "bold 15px sans-serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("Hari " + day + " / " + SEASON_DAYS + "  ·  " + seasonName + "  ·  " + weather, 700, 28);

  ctx.fillStyle = "#6fbf3f";
  ctx.fillRect(1050, 8, 120, 40);
  ctx.strokeStyle = "#3d6b24";
  ctx.lineWidth = 2;
  ctx.strokeRect(1050, 8, 120, 40);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px sans-serif";
  ctx.fillText("Akhiri Hari", 1110, 28);

  ctx.fillStyle = "#f2c744";
  ctx.fillRect(1180, 8, 88, 40);
  ctx.strokeStyle = "#8a6b1f";
  ctx.strokeRect(1180, 8, 88, 40);
  ctx.fillStyle = "#2f4a2f";
  ctx.fillText("Jual Panen", 1224, 28);

  ctx.restore();
}

function drawSeedPanel(ctx, state, ui) {
  const L = gardenLayout();
  const rows = L.seedRows || [];
  const buys = L.buyButtons || [];
  const cropList = Array.isArray(CROPS) ? CROPS : Object.values(CROPS);

  ctx.save();
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(8, 64, 188, 496);
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(8, 64, 188, 496);

  ctx.fillStyle = "#2f4a2f";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("BENIH", 20, 88);

  for (let i = 0; i < rows.length && i < cropList.length; i++) {
    const r = rows[i];
    const crop = cropList[i];
    const cid = crop.id || ("c" + i);
    const rw = r.w != null ? r.w : 172;
    const rh = r.h != null ? r.h : 54;
    const rx = r.x != null ? r.x : 16;
    const ry = r.y != null ? r.y : (104 + i * 56);

    const sel = ui.selectedCropId === cid;
    ctx.fillStyle = sel ? "#f7e9b3" : "rgba(0,0,0,0.12)";
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 1;
    ctx.strokeRect(rx, ry, rw, rh);

    ctx.fillStyle = "#2f4a2f";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(crop.name || cid, rx + 8, ry + 14);

    const price = crop.seedPrice || crop.price || 0;
    const seeds = (state.seeds && state.seeds[cid]) || 0;
    const grow = crop.growDays || crop.days || "?";
    ctx.fillStyle = "#5a6b52";
    ctx.font = "11px sans-serif";
    ctx.fillText("Rp " + price + " | x" + seeds + " | " + grow + " hari", rx + 8, ry + 34);

    const b = buys[i];
    if (b) {
      const bx = b.x != null ? b.x : (rx + rw - 44);
      const by = b.y != null ? b.y : (ry + rh - 22);
      const bw = b.w != null ? b.w : 38;
      const bh = b.h != null ? b.h : 18;
      ctx.fillStyle = "#6fbf3f";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = "#2f4a2f";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, bh);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 10px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("BELI", bx + bw / 2, by + bh / 2 + 1);
      ctx.textAlign = "left";
    }
  }

  ctx.restore();
}

function drawToolPanel(ctx, state, ui) {
  const L = gardenLayout();
  const tb = L.toolButtons || [];
  const cropList = Array.isArray(CROPS) ? CROPS : Object.values(CROPS);

  ctx.save();
  ctx.textBaseline = "middle";
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(1080, 64, 192, 496);
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 3;
  ctx.strokeRect(1080, 64, 192, 496);

  ctx.fillStyle = "#2f4a2f";
  ctx.font = "bold 18px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("ALAT", 1096, 88);

  const toolIds = ["tanam", "siram", "panen"];
  for (let i = 0; i < toolIds.length; i++) {
    const tid = toolIds[i];
    const b = Array.isArray(tb) ? tb[i] : tb[tid];
    if (!b) continue;
    const bx = b.x != null ? b.x : 1090;
    const by = b.y != null ? b.y : (104 + i * 46);
    const bw = b.w != null ? b.w : 172;
    const bh = b.h != null ? b.h : 38;
    const sel = ui.selectedTool === tid;

    ctx.fillStyle = sel ? "#f7e9b3" : "#3d5c3d";
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = sel ? "#f2c744" : PALETTE.panelBorder;
    ctx.lineWidth = sel ? 3 : 1;
    ctx.strokeRect(bx, by, bw, bh);

    const cx = bx + 20, cy = by + bh / 2;
    if (tid === "tanam") {
      ctx.beginPath();
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx - 8, cy + 6);
      ctx.lineTo(cx + 8, cy + 6);
      ctx.closePath();
      ctx.fillStyle = "#7b4b22";
      ctx.fill();
    } else if (tid === "siram") {
      drawWateringCan(ctx, cx - 12, cy - 8, 0.6);
    } else {
      ctx.strokeStyle = sel ? "#2f4a2f" : "#ffffff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 9, 0, Math.PI);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy + 2, 5, Math.PI, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = sel ? "#2f4a2f" : "#ffffff";
    ctx.font = "bold 13px sans-serif";
    ctx.textAlign = "left";
    const label = (TOOL_NAMES && (TOOL_NAMES[tid] || TOOL_NAMES[i])) || tid;
    ctx.fillText(label, bx + 40, cy);
  }

  ctx.fillStyle = "#2f4a2f";
  ctx.font = "bold 16px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("PANEN", 1096, 300);

  const curSeason = seasonOfDay(state.day);
  let total = 0;
  let y = 318;
  for (let i = 0; i < cropList.length; i++) {
    const crop = cropList[i];
    const cid = crop.id || ("c" + i);
    const n = (state.harvest && state.harvest[cid]) || 0;
    if (n <= 0) continue;
    const price = crop.sellPrice || crop.price || 0;
    const match = curSeason && crop.bestSeason === curSeason.id;
    const unitPrice = match ? Math.floor(price * 1.5) : price;
    const val = unitPrice * n;
    total += val;

    ctx.fillStyle = "#2f4a2f";
    ctx.font = "13px sans-serif";
    ctx.textAlign = "left";
    const nm = crop.shortName || crop.name || cid;
    ctx.fillText(nm + " x" + n, 1096, y);
    ctx.textAlign = "right";
    ctx.fillStyle = "#8a6b1f";
    ctx.fillText("Rp " + val + (match ? "*" : ""), 1260, y);
    y += 18;
  }

  ctx.textAlign = "left";
  ctx.fillStyle = "#2f4a2f";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("Total: Rp " + total, 1096, Math.min(y + 4, 458));

  const handY = 470;
  ctx.fillStyle = "#3d5c3d";
  ctx.fillRect(1090, handY, 172, 82);
  ctx.strokeStyle = PALETTE.panelBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(1090, handY, 172, 82);

  ctx.fillStyle = "#dfe8d2";
  ctx.font = "11px sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("DI TANGAN", 1098, handY + 14);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 13px sans-serif";
  const curToolLabel = (TOOL_NAMES && (TOOL_NAMES[ui.selectedTool] || ui.selectedTool)) || ui.selectedTool || "-";
  ctx.fillText(curToolLabel, 1098, handY + 30);

  if (ui.selectedTool === "siram") {
    drawWateringCan(ctx, 1205, handY + 48, 1.1);
  }

  ctx.restore();
}
function drawCalendarStrip(ctx, state) {
  const season = seasonOfDay(state.day);
  const accent = (season && season.accent) || "#7a9a4a";
  const seasonName = (season && season.name) || "";

  ctx.fillStyle = "#f4ecd8";
  ctx.fillRect(0, 568, CANVAS_WIDTH, 144);

  ctx.fillStyle = "#3a2a1a";
  ctx.font = "bold 17px sans-serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("KALENDER MUSIM", 16, 592);

  ctx.fillStyle = accent;
  ctx.font = "bold 14px sans-serif";
  ctx.fillText(seasonName, 16, 618);

  const today = dayInSeason(state.day);
  const cw = 34, ch = 46, cy = 600, sx = 210;
  for (let i = 0; i < SEASON_DAYS; i++) {
    const cx = sx + i * cw;
    const d = i + 1;
    let fill = "#e8e0d0";
    if (d < today) fill = accent;
    else if (d === today) fill = "#f8ecb0";

    ctx.fillStyle = fill;
    ctx.fillRect(cx, cy, cw - 4, ch);

    if (d === today) {
      ctx.strokeStyle = "#c9a227";
      ctx.lineWidth = 3;
      ctx.strokeRect(cx + 1.5, cy + 1.5, cw - 7, ch - 3);
      ctx.fillStyle = "#c9a227";
      ctx.beginPath();
      ctx.arc(cx + (cw - 4) / 2, cy + ch - 8, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = d < today ? "#ffffff" : "#5a4a3a";
    ctx.font = "10px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(String(d), cx + (cw - 4) / 2, cy + 5);
  }

  const tx = 1170;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#5a4a3a";
  ctx.font = "bold 13px sans-serif";
  ctx.fillText("Target: " + state.harvestedThisSeason + "/" + SEASON_TARGET, tx, 618);

  const bw = 92, bh = 9;
  ctx.fillStyle = "#d8cdb8";
  ctx.fillRect(tx, 630, bw, bh);
  const p = Math.max(0, Math.min(1, state.harvestedThisSeason / SEASON_TARGET));
  ctx.fillStyle = accent;
  ctx.fillRect(tx, 630, bw * p, bh);
  ctx.strokeStyle = "#8a7a5a";
  ctx.lineWidth = 1;
  ctx.strokeRect(tx + 0.5, 630.5, bw - 1, bh - 1);
}

function drawGarden(ctx, state, ui) {
  const season = seasonOfDay(state.day);
  const skyTop = (season && season.skyTop) || "#a8d8f0";
  const skyBottom = (season && season.skyBottom) || "#fbe9c8";

  const skyGrad = ctx.createLinearGradient(0, 0, 0, 560);
  skyGrad.addColorStop(0, skyTop);
  skyGrad.addColorStop(1, skyBottom);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, CANVAS_WIDTH, 560);

  ctx.fillStyle = "#ffda52";
  ctx.beginPath();
  ctx.arc(1140, 100, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#8a8a92";
  const buildings = [
    [30, 380, 80], [125, 350, 70], [205, 400, 60], [280, 340, 90],
    [380, 390, 70], [460, 360, 80], [550, 410, 60], [620, 370, 90],
    [720, 350, 70], [800, 395, 80], [890, 365, 75], [975, 385, 70],
    [1055, 355, 85], [1150, 395, 90]
  ];
  for (let i = 0; i < buildings.length; i++) {
    const b = buildings[i];
    ctx.fillRect(b[0], b[1], b[2], 470 - b[1]);
  }

  ctx.fillStyle = "#c9a06a";
  ctx.fillRect(0, 560, CANVAS_WIDTH, 160);

  const layout = gardenLayout();
  for (let i = 0; i < layout.plots.length; i++) {
    drawPlot(ctx, state.plots[i], layout.plots[i], state.day, i === ui.hoverPlot);
  }

  drawTopBar(ctx, state);
  drawSeedPanel(ctx, state, ui);
  drawToolPanel(ctx, state, ui);
  drawCalendarStrip(ctx, state);

  if (state.message) {
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const mw = ctx.measureText(state.message).width + 26;
    ctx.fillStyle = "rgba(253,246,227,0.92)";
    ctx.fillRect(CANVAS_WIDTH / 2 - mw / 2, 529, mw, 32);
    ctx.strokeStyle = "#b89868";
    ctx.lineWidth = 1;
    ctx.strokeRect(CANVAS_WIDTH / 2 - mw / 2 + 0.5, 529.5, mw - 1, 31);
    ctx.fillStyle = "#3a2a1a";
    ctx.fillText(state.message, CANVAS_WIDTH / 2, 545);
  }

  if (ui.showHelp) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const pw = 540, ph = 330;
    const px = (CANVAS_WIDTH - pw) / 2, py = (CANVAS_HEIGHT - ph) / 2;
    ctx.fillStyle = "#fdf6e3";
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = "#c9a227";
    ctx.lineWidth = 4;
    ctx.strokeRect(px + 3, py + 3, pw - 6, ph - 6);

    ctx.fillStyle = "#3a2a1a";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold 22px sans-serif";
    ctx.fillText("CARA BERMAIN", CANVAS_WIDTH / 2, py + 36);

    ctx.font = "15px sans-serif";
    ctx.textAlign = "left";
    const help = [
      "• Klik benih, lalu klik bedengan untuk menanam",
      "• Siram tanaman setiap hari",
      "• Panen saat tanaman sudah matang",
      "• Jual hasil panen untuk mendapat koin",
      "• Akhiri hari untuk berpindah ke hari berikutnya",
      "",
      "Tombol 1/2/3 ganti alat • Spasi akhiri hari • S jual"
    ];
    let ly = py + 78;
    for (let i = 0; i < help.length; i++) {
      ctx.fillText(help[i], px + 34, ly);
      ly += 26;
    }
  }

  if (ui.selectedTool === "siram") {
    drawWateringCan(ctx, ui.mouseX || 0, ui.mouseY || 0, 1);
  }
}

function drawTitleOverlay(ctx, state) {
  ctx.fillStyle = "rgba(20, 15, 10, 0.65)";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  const pw = 620, ph = 340;
  const px = (CANVAS_WIDTH - pw) / 2, py = (CANVAS_HEIGHT - ph) / 2;
  ctx.fillStyle = "#fdf6e3";
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = "#c9a227";
  ctx.lineWidth = 6;
  ctx.strokeRect(px + 4, py + 4, pw - 8, ph - 8);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = "#3a2a1a";
  ctx.font = "bold 64px sans-serif";
  ctx.fillText("TERAS SURYA", CANVAS_WIDTH / 2, py + 110);

  ctx.fillStyle = "#7a5a3a";
  ctx.font = "italic 19px sans-serif";
  ctx.fillText("Tanam di atap kota, panen di empat musim.", CANVAS_WIDTH / 2, py + 190);

  ctx.fillStyle = "#3a6a2a";
  ctx.font = "bold 22px sans-serif";
  ctx.fillText("Klik untuk mulai berkebun", CANVAS_WIDTH / 2, py + 265);
}

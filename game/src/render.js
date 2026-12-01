// render.js — semua gambar Teras Surya di atas satu canvas 2D.
// Tiap fungsi menggambar satu bagian layar; tidak ada logika permainan di sini.

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawText(ctx, text, x, y, size, color, align, bold) {
  ctx.fillStyle = color || "#222";
  ctx.font = (bold ? "bold " : "") + size + "px Trebuchet MS, Verdana, sans-serif";
  ctx.textAlign = align || "left";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y);
}

function drawSkyAndCity(ctx, state) {
  var season = SEASONS[currentSeasonIndex(state)];
  var grad = ctx.createLinearGradient(0, 0, 0, 200);
  grad.addColorStop(0, season.sky);
  grad.addColorStop(1, season.sky2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CANVAS_W, 200);
  ctx.fillStyle = season.sun;
  ctx.beginPath();
  ctx.arc(1180, 88, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(90,110,140,0.55)";
  var heights = [30, 48, 38, 56, 42, 50, 34, 44];
  for (var i = 0; i < heights.length; i++) {
    var bx = 690 + i * 72;
    ctx.fillRect(bx, 120 - heights[i], 58, heights[i]);
    ctx.fillStyle = "rgba(255,240,170,0.8)";
    for (var w = 0; w < 3; w++) ctx.fillRect(bx + 8 + w * 18, 120 - heights[i] + 10, 10, 10);
    ctx.fillStyle = "rgba(90,110,140,0.55)";
  }
  ctx.fillStyle = season.hill;
  ctx.fillRect(0, 112, CANVAS_W, 8);
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = "rgba(27,60,38,0.92)";
  ctx.fillRect(0, 0, CANVAS_W, 64);
  drawText(ctx, GAME_TITLE, 24, 24, 30, "#ffe082", "left", true);
  drawText(ctx, GAME_TAGLINE, 24, 50, 14, "#e8f5e9", "left", false);
  var season = SEASONS[currentSeasonIndex(state)];
  drawText(ctx, "Hari " + state.day + " / " + (SEASON_DAYS * SEASONS.length), 560, 22, 20, "#ffffff", "left", true);
  drawText(ctx, "Musim: " + season.name + "  (hari ke-" + dayInSeason(state.day) + ")", 560, 48, 14, "#c8e6c9", "left", false);
  drawText(ctx, "Koin: " + state.coins, 830, 22, 20, "#ffd54f", "left", true);
  drawText(ctx, "Target panen: " + state.seasonHarvests + "/" + SEASON_TARGET, 830, 48, 14, "#ffffff", "left", false);
  ctx.fillStyle = "#2e7d32";
  roundRect(ctx, 1060, 16, 196, 34, 8);
  ctx.fill();
  drawText(ctx, "Total panen: " + state.totalHarvests, 1158, 33, 15, "#ffffff", "center", true);
}

function drawMoistureBar(ctx, x, y, w, moisture) {
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(x, y, w, 9);
  var frac = moisture / MOISTURE_MAX;
  ctx.fillStyle = frac >= 0.3 ? "#29b6f6" : "#ef5350";
  ctx.fillRect(x + 1, y + 1, (w - 2) * frac, 7);
  drawText(ctx, "air " + Math.round(moisture) + "%", x + w + 6, y + 5, 10, "#4e342e", "left", false);
}

function drawCropPlant(ctx, cx, baseY, crop, stage, pest) {
  if (stage === 1) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 14);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.ellipse(cx - 6, baseY - 14, 7, 4, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 6, baseY - 14, 7, 4, 0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (stage === 2) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 30);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    for (var i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.ellipse(cx - 12 + i * 8, baseY - 22 - (i % 2) * 6, 9, 5, (i - 1.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 3) {
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 42);
    ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(cx, baseY - 40, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(cx - 8, baseY - 46, 5, 0, Math.PI * 2);
    ctx.arc(cx + 8, baseY - 46, 5, 0, Math.PI * 2);
    ctx.arc(cx, baseY - 36, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffeb3b";
    ctx.beginPath();
    ctx.arc(cx, baseY - 43, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    if (crop.shape === "tall") {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx, baseY - 56);
      ctx.stroke();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.ellipse(cx, baseY - 44, 9, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(cx - 12, baseY - 26, 12, 5, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 12, baseY - 26, 12, 5, 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.shape === "flower") {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx, baseY - 44);
      ctx.stroke();
      ctx.fillStyle = crop.fruit;
      for (var p = 0; p < 8; p++) {
        var a = (p / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(cx + Math.cos(a) * 13, baseY - 48 + Math.sin(a) * 13, 9, 6, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "#8d6e63";
      ctx.beginPath();
      ctx.arc(cx, baseY - 48, 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (crop.shape === "root") {
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(cx - 8, baseY - 30, 8, 14, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 8, baseY - 30, 8, 14, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 9, baseY - 18);
      ctx.lineTo(cx + 9, baseY - 18);
      ctx.lineTo(cx, baseY + 2);
      ctx.closePath();
      ctx.fill();
    } else if (crop.shape === "leaf") {
      ctx.fillStyle = crop.leaf;
      for (var l = 0; l < 5; l++) {
        var lift = (2 - Math.abs(l - 2)) * 4;
        ctx.beginPath();
        ctx.ellipse(cx - 14 + l * 7, baseY - 16 - lift, 10, 12, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.strokeStyle = crop.leaf;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx, baseY - 34);
      ctx.stroke();
      ctx.fillStyle = crop.leaf;
      ctx.beginPath();
      ctx.ellipse(cx - 12, baseY - 28, 13, 7, -0.4, 0, Math.PI * 2);
      ctx.ellipse(cx + 12, baseY - 28, 13, 7, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = crop.fruit;
      var n = crop.shape === "berry" ? 5 : 3;
      for (var f = 0; f < n; f++) {
        ctx.beginPath();
        ctx.arc(cx - 12 + f * 6, baseY - 40 + (f % 2) * 8, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.fillStyle = "#ffd54f";
    ctx.font = "bold 20px Trebuchet MS, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("★", cx + 26, baseY - 44);
  }
  if (pest) {
    ctx.fillStyle = "#212121";
    ctx.beginPath();
    ctx.arc(cx - 16, baseY - 52, 5, 0, Math.PI * 2);
    ctx.arc(cx + 14, baseY - 48, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#212121";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 20, baseY - 58);
    ctx.lineTo(cx - 12, baseY - 56);
    ctx.moveTo(cx + 10, baseY - 54);
    ctx.lineTo(cx + 18, baseY - 52);
    ctx.stroke();
  }
}

function drawBeds(ctx, state) {
  drawText(ctx, "KEBUN ATAP — 12 bedengan", LAYOUT.gardenX, 112, 16, "#1b3a24", "left", true);
  for (var r = 0; r < BEDS_ROWS; r++) {
    for (var c = 0; c < BEDS_COLS; c++) {
      var i = r * BEDS_COLS + c;
      var bed = state.beds[i];
      var bx = LAYOUT.gardenX + c * (LAYOUT.bedW + LAYOUT.bedGapX);
      var by = LAYOUT.gardenY + r * (LAYOUT.bedH + LAYOUT.bedGapY);
      ctx.fillStyle = "#8d6e63";
      roundRect(ctx, bx, by, LAYOUT.bedW, LAYOUT.bedH, 10);
      ctx.fill();
      ctx.fillStyle = bed.moisture >= 30 ? "#6d4c41" : "#a1887f";
      roundRect(ctx, bx + 6, by + 6, LAYOUT.bedW - 12, LAYOUT.bedH - 28, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,0.15)";
      ctx.lineWidth = 2;
      for (var line = 1; line < 3; line++) {
        ctx.beginPath();
        ctx.moveTo(bx + 10, by + 14 + line * 18);
        ctx.lineTo(bx + LAYOUT.bedW - 10, by + 14 + line * 18);
        ctx.stroke();
      }
      if (bed.crop) {
        var crop = cropById(bed.crop);
        var stage = bedStage(state, bed);
        drawCropPlant(ctx, bx + LAYOUT.bedW / 2, by + LAYOUT.bedH - 32, crop, stage, bed.pest);
        drawText(ctx, crop.name, bx + LAYOUT.bedW / 2, by + 14, 12, "#ffffff", "center", true);
        if (bedIsMature(state, bed)) {
          ctx.fillStyle = "#ffd54f";
          roundRect(ctx, bx + LAYOUT.bedW - 62, by + 24, 56, 20, 10);
          ctx.fill();
          drawText(ctx, "PANEN!", bx + LAYOUT.bedW - 34, by + 35, 12, "#4e342e", "center", true);
        } else {
          drawText(ctx, "tahap " + stage + "/4", bx + LAYOUT.bedW - 34, by + 34, 11, "#ffe0b2", "center", false);
        }
        if (bed.pest) {
          ctx.fillStyle = "#c62828";
          roundRect(ctx, bx + 6, by + 24, 52, 20, 10);
          ctx.fill();
          drawText(ctx, "HAMA!", bx + 32, by + 35, 12, "#ffffff", "center", true);
        }
      } else {
        drawText(ctx, "kosong", bx + LAYOUT.bedW / 2, by + 40, 13, "#d7ccc8", "center", false);
        drawText(ctx, "klik untuk tanam", bx + LAYOUT.bedW / 2, by + 58, 11, "#bcaaa4", "center", false);
      }
      drawMoistureBar(ctx, bx + 8, by + LAYOUT.bedH - 18, 84, bed.moisture);
    }
  }
}

function drawWateringCan(ctx, x, y, scale, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt || 0);
  ctx.scale(scale || 1, scale || 1);
  ctx.fillStyle = "#0288d1";
  roundRect(ctx, -18, -14, 36, 28, 6);
  ctx.fill();
  ctx.fillStyle = "#0277bd";
  ctx.fillRect(-14, -20, 20, 8);
  ctx.strokeStyle = "#0277bd";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(34, -16);
  ctx.stroke();
  ctx.fillStyle = "#4fc3f7";
  ctx.beginPath();
  ctx.arc(36, -17, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#01579b";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-20, 0, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = "#b3e5fc";
  ctx.beginPath();
  ctx.arc(40, -12, 2, 0, Math.PI * 2);
  ctx.arc(44, -6, 2, 0, Math.PI * 2);
  ctx.arc(38, -4, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGardener(ctx, state, mouse) {
  var gx = 700;
  var gy = 390;
  ctx.fillStyle = "#5d4037";
  ctx.fillRect(gx - 4, gy + 26, 34, 6);
  ctx.fillStyle = "#ef6c00";
  roundRect(ctx, gx + 8, gy - 6, 26, 40, 8);
  ctx.fill();
  ctx.fillStyle = "#ffccbc";
  ctx.beginPath();
  ctx.arc(gx + 21, gy - 16, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#fdd835";
  ctx.beginPath();
  ctx.arc(gx + 21, gy - 20, 13, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(gx + 8, gy - 22, 26, 4);
  ctx.fillStyle = "#4e342e";
  ctx.beginPath();
  ctx.arc(gx + 17, gy - 15, 2, 0, Math.PI * 2);
  ctx.arc(gx + 25, gy - 15, 2, 0, Math.PI * 2);
  ctx.fill();
  drawWateringCan(ctx, gx + 44, gy + 14, 1.1, state.tool === "water" ? -0.35 : 0.1);
  drawText(ctx, "Sari si Tukang Kebun", gx + 21, gy + 46, 11, "#3e2723", "center", true);
  drawText(ctx, state.tool === "water" ? "Kaleng di tangan — klik bedengan!" : "Alat: " + TOOLS.filter(function (t) { return t.id === state.tool; })[0].label, gx + 21, gy + 62, 11, "#5d4037", "center", false);
}

function drawToolsAndCalendar(ctx, state) {
  drawText(ctx, "ALAT  (1/2/3)", LAYOUT.toolX, 118, 14, "#1b3a24", "left", true);
  for (var i = 0; i < TOOLS.length; i++) {
    var tx = LAYOUT.toolX + i * (LAYOUT.toolW + 8);
    var active = state.tool === TOOLS[i].id;
    ctx.fillStyle = active ? "#2e7d32" : "#ffffff";
    roundRect(ctx, tx, LAYOUT.toolY, LAYOUT.toolW, LAYOUT.toolH, 8);
    ctx.fill();
    ctx.strokeStyle = active ? "#1b5e20" : "#a5d6a7";
    ctx.lineWidth = 2;
    roundRect(ctx, tx, LAYOUT.toolY, LAYOUT.toolW, LAYOUT.toolH, 8);
    ctx.stroke();
    drawText(ctx, "[" + TOOLS[i].key + "] " + TOOLS[i].label, tx + LAYOUT.toolW / 2, LAYOUT.toolY + 22, 15, active ? "#ffffff" : "#2e7d32", "center", true);
  }
  if (state.tool === "water") drawWateringCan(ctx, 1230, 188, 0.9, -0.3);
  drawText(ctx, "KALENDER MUSIM " + SEASONS[currentSeasonIndex(state)].name.toUpperCase(), LAYOUT.calendarX, 196, 14, "#1b3a24", "left", true);
  var today = dayInSeason(state.day);
  for (var d = 1; d <= SEASON_DAYS; d++) {
    var col = (d - 1) % 7;
    var row = Math.floor((d - 1) / 7);
    var cx = LAYOUT.calendarX + col * (LAYOUT.cellW + 4);
    var cy = LAYOUT.calendarY + row * (LAYOUT.cellH + 4);
    ctx.fillStyle = d === today ? "#ff8f00" : (d < today ? "#c8e6c9" : "#ffffff");
    roundRect(ctx, cx, cy, LAYOUT.cellW, LAYOUT.cellH, 5);
    ctx.fill();
    ctx.strokeStyle = "#a5d6a7";
    ctx.lineWidth = 1;
    roundRect(ctx, cx, cy, LAYOUT.cellW, LAYOUT.cellH, 5);
    ctx.stroke();
    drawText(ctx, String(d), cx + LAYOUT.cellW / 2, cy + LAYOUT.cellH / 2, 12, d === today ? "#ffffff" : "#33691e", "center", true);
  }
  drawText(ctx, "Hari ini: " + today + " / 28  •  " + SEASONS[currentSeasonIndex(state)].note, LAYOUT.calendarX, 330, 12, "#33691e", "left", false);
  drawText(ctx, state.lastRain ? "☔ Hujan semalam menyiram semua bedengan." : "Tidak hujan semalam.", LAYOUT.calendarX, 350, 12, "#455a64", "left", false);
}

function drawSeedPanel(ctx, state) {
  drawText(ctx, "TOKO & BENIH  —  klik untuk beli / pilih  (harga = koin)", LAYOUT.seedPanelX, 492, 14, "#1b3a24", "left", true);
  for (var i = 0; i < CROPS.length; i++) {
    var crop = CROPS[i];
    var col = i % 4;
    var row = Math.floor(i / 4);
    var sx = LAYOUT.seedPanelX + col * (LAYOUT.seedW + LAYOUT.seedGap);
    var sy = LAYOUT.seedPanelY + row * (LAYOUT.seedH + 8);
    var selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? "#fff8e1" : "#ffffff";
    roundRect(ctx, sx, sy, LAYOUT.seedW, LAYOUT.seedH, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? "#ff8f00" : "#c8e6c9";
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, sx, sy, LAYOUT.seedW, LAYOUT.seedH, 8);
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(sx + 18, sy + 20, 9, 0, Math.PI * 2);
    ctx.fill();
    drawText(ctx, crop.short, sx + 34, sy + 16, 12, "#263238", "left", true);
    drawText(ctx, "benih " + crop.seed + " k  •  jual " + crop.sell + " k", sx + 34, sy + 34, 11, "#5d4037", "left", false);
    drawText(ctx, "punya: " + (state.seeds[crop.id] || 0), sx + 34, sy + 50, 11, "#2e7d32", "left", true);
    if (isSeasonCrop(crop, currentSeasonIndex(state))) {
      ctx.fillStyle = "#ff8f00";
      roundRect(ctx, sx + LAYOUT.seedW - 52, sy + 4, 48, 16, 8);
      ctx.fill();
      drawText(ctx, "MUSIM!", sx + LAYOUT.seedW - 28, sy + 13, 10, "#ffffff", "center", true);
    }
  }
}

function drawHarvestPanel(ctx, state) {
  drawText(ctx, "PANEN & JUAL  —  S = jual semua", LAYOUT.harvestX, 492, 14, "#1b3a24", "left", true);
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, LAYOUT.harvestX, LAYOUT.harvestY, LAYOUT.harvestW, LAYOUT.harvestH, 8);
  ctx.fill();
  ctx.strokeStyle = "#c8e6c9";
  ctx.lineWidth = 1;
  roundRect(ctx, LAYOUT.harvestX, LAYOUT.harvestY, LAYOUT.harvestW, LAYOUT.harvestH, 8);
  ctx.stroke();
  var x = LAYOUT.harvestX + 12;
  var any = false;
  for (var i = 0; i < CROPS.length; i++) {
    var n = state.harvest[CROPS[i].id] || 0;
    if (n > 0) {
      any = true;
      ctx.fillStyle = CROPS[i].fruit;
      ctx.beginPath();
      ctx.arc(x + 8, LAYOUT.harvestY + 20, 8, 0, Math.PI * 2);
      ctx.fill();
      drawText(ctx, CROPS[i].name + " ×" + n, x + 20, LAYOUT.harvestY + 20, 12, "#263238", "left", true);
      x += 20 + ctx.measureText(CROPS[i].name + " ×" + n).width + 18;
      if (x > LAYOUT.harvestX + LAYOUT.harvestW - 60) break;
    }
  }
  if (!any) drawText(ctx, "Belum ada panen — panen tanaman matang, lalu jual di sini.", LAYOUT.harvestX + 12, LAYOUT.harvestY + 20, 12, "#78909c", "left", false);
  drawText(ctx, "Total nilai panen musim ini: Rp " + state.totalEarned, LAYOUT.harvestX + 12, LAYOUT.harvestY + 46, 12, "#33691e", "left", true);
  ctx.fillStyle = "#2e7d32";
  roundRect(ctx, LAYOUT.endDayX, LAYOUT.endDayY, LAYOUT.endDayW, LAYOUT.endDayH, 10);
  ctx.fill();
  drawText(ctx, "AKHIRI HARI  [Spasi]", LAYOUT.endDayX + LAYOUT.endDayW / 2, LAYOUT.endDayY + 25, 16, "#ffffff", "center", true);
  ctx.fillStyle = "#ff8f00";
  roundRect(ctx, LAYOUT.sellX, LAYOUT.sellY, LAYOUT.sellW, LAYOUT.sellH, 10);
  ctx.fill();
  drawText(ctx, "JUAL SEMUA  [S]", LAYOUT.sellX + LAYOUT.sellW / 2, LAYOUT.sellY + 18, 15, "#ffffff", "center", true);
  ctx.fillStyle = "rgba(27,60,38,0.9)";
  roundRect(ctx, 24, 664, 1232, 36, 8);
  ctx.fill();
  drawText(ctx, state.message, 36, 682, 14, "#ffffff", "left", false);
  drawText(ctx, "Esc = bantuan", 1220, 682, 12, "#c8e6c9", "right", false);
}

function drawOverlays(ctx, state, mouse) {
  if (state.tool === "water" && mouse) {
    drawWateringCan(ctx, mouse.x + 14, mouse.y - 6, 0.9, -0.3);
  }
  if (state.showHelp) {
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ctx.fillStyle = "#fffde7";
    roundRect(ctx, 340, 130, 600, 440, 16);
    ctx.fill();
    drawText(ctx, "CARA BERMAIN — TERAS SURYA", 640, 170, 24, "#2e7d32", "center", true);
    var lines = [
      "1 / 2 / 3 — pilih alat Tanam / Siram / Panen.",
      "Klik benih di panel bawah, lalu klik bedengan kosong.",
      "Tanaman hanya tumbuh bila kelembapan ≥ 30%.",
      "Siram dengan kaleng (alat 2) atau tunggu hujan.",
      "Hama muncul acak — klik bedengan berhama untuk membersihkan.",
      "Panen saat tanaman matang (bintang + label PANEN!).",
      "Spasi — akhiri hari.  S — jual semua panen.",
      "Target: 20 panen tiap musim (28 hari).",
      "Musim tanaman tumbuh 1 hari lebih cepat, harga jual 1,5×.",
      "Esc — tutup bantuan ini."
    ];
    for (var i = 0; i < lines.length; i++) drawText(ctx, lines[i], 380, 210 + i * 32, 16, "#37474f", "left", false);
    drawText(ctx, "Klik di mana saja untuk lanjut.", 640, 545, 14, "#78909c", "center", false);
  }
  if (state.showTitle) {
    ctx.fillStyle = "rgba(20,50,30,0.72)";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawText(ctx, GAME_TITLE, 640, 250, 84, "#ffe082", "center", true);
    drawText(ctx, GAME_TAGLINE, 640, 320, 26, "#ffffff", "center", false);
    drawText(ctx, "Kebun atap kota — 12 bedengan, 8 tanaman, 4 musim.", 640, 360, 18, "#c8e6c9", "center", false);
    drawText(ctx, "Klik untuk mulai berkebun  •  Esc untuk bantuan", 640, 420, 18, "#ffffff", "center", true);
  }
  if (state.gameOver) {
    ctx.fillStyle = "rgba(20,50,30,0.8)";
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    drawText(ctx, "PANEN RAYA SELESAI!", 640, 300, 48, "#ffe082", "center", true);
    drawText(ctx, "Total panen: " + state.totalHarvests + "  •  Total nilai: Rp " + state.totalEarned, 640, 360, 24, "#ffffff", "center", false);
    drawText(ctx, "Terima kasih sudah berkebun di Teras Surya.", 640, 400, 18, "#c8e6c9", "center", false);
  }
}

function renderGame(ctx, state, mouse) {
  ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
  ctx.fillStyle = "#a5d6a7";
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  drawSkyAndCity(ctx, state);
  ctx.fillStyle = "#8d6e63";
  ctx.fillRect(0, 120, CANVAS_W, 576);
  ctx.fillStyle = "#a1887f";
  ctx.fillRect(0, 120, CANVAS_W, 10);
  drawTopBar(ctx, state);
  drawBeds(ctx, state);
  drawToolsAndCalendar(ctx, state);
  drawGardener(ctx, state, mouse);
  drawSeedPanel(ctx, state);
  drawHarvestPanel(ctx, state);
  drawOverlays(ctx, state, mouse);
}


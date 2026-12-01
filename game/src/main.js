// main.js — bootstrap dan loop utama Teras Surya.
// Membuat state, memasang input, menerapkan scene ?shot=, lalu menggambar
// tiap frame dengan requestAnimationFrame. Tidak ada request jaringan.

var mouse = { x: 640, y: 360 };

function bootTerasSurya() {
  var canvas = document.getElementById("game");
  var ctx = canvas.getContext("2d");
  canvas.setAttribute("tabindex", "0");
  var q = parseQuery();
  var seed = parseInt(q.seed || "1", 10);
  if (isNaN(seed)) seed = 1;
  var state = newGameState(seed);
  window.__terasState = state;
  applyShotFromUrl(state);
  attachInput(canvas, state, mouse);
  if (state.tool === "water") {
    mouse.x = 620;
    mouse.y = 290;
  }

  function frame() {
    if (state.messageTimer > 0) state.messageTimer--;
    renderGame(ctx, state, mouse);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return state;
}

document.addEventListener("DOMContentLoaded", bootTerasSurya);

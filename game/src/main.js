// main.js — boot + loop utama Teras Surya. Membaca ?shot= dan ?seed= dari URL.
(function () {
  try {
    const params = new URLSearchParams(window.location.search);
    const shot = params.get("shot") || "";
    const seed = params.get("seed") || "1";

    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");
    canvas.width = CANVAS_WIDTH;
    canvas.height = CANVAS_HEIGHT;

    const state = createGardenState(seed);
    const ui = createGardenUI();

    let started = false;

    if (shot === "start" || shot === "play" || shot === "end") {
      setupGardenShot(state, shot, ui);
      window.__gardenShot = shot;
    }

    if (shot === "play" || shot === "end") {
      started = true;
    } else {
      started = false;
    }

    if (!started) {
      canvas.addEventListener(
        "click",
        function () {
          started = true;
        },
        { once: true }
      );
    }

    attachGardenInput(canvas, state, ui);
    window.__garden = { state, ui, canvas };

    function loop() {
      drawGarden(ctx, state, ui);
      if (!started) {
        drawTitleOverlay(ctx, state);
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
  } catch (err) {
    const div = document.createElement("div");
    div.textContent = "Error: " + (err && err.message ? err.message : String(err));
    document.body.appendChild(div);
  }
})();

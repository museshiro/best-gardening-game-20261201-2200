// main.ts — program penyerahan entry Teras Surya (Node 22, stdlib saja).
// Menyalin game/ dan screenshots/ dari sebelah file ini ke direktori output
// (MAKEFUN_OUTPUT_DIR di luar grader, /output di grader), lalu menulis
// dossier.json lewat buildDossier dari vendor/makefun-game.ts.
// Tidak pernah menghapus direktori output itu sendiri.

import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from "./vendor/makefun-game.ts";

const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: DOSSIER_MAX_IMAGES, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

function listFilesRecursive(dir: string, base: string, out: string[]): void {
  let entries: string[] = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return;
  }
  for (const name of entries.sort()) {
    const full = join(dir, name);
    const rel = base ? base + "/" + name : name;
    let st;
    try {
      st = statSync(full);
    } catch {
      continue;
    }
    if (st.isDirectory()) listFilesRecursive(full, rel, out);
    else if (st.isFile()) out.push(rel);
  }
}

function checkCaps(gameDir: string, shotsDir: string): string[] {
  const problems: string[] = [];
  const gameFiles: string[] = [];
  listFilesRecursive(gameDir, "", gameFiles);
  if (gameFiles.length > CAPS.game_max_files) {
    problems.push(`game files ${gameFiles.length} > cap ${CAPS.game_max_files}`);
  }
  let gameBytes = 0;
  for (const rel of gameFiles) {
    if (Buffer.byteLength(rel, "utf8") > CAPS.game_path_max_bytes) {
      problems.push(`game path too long: ${rel}`);
    }
    try {
      gameBytes += statSync(join(gameDir, rel)).size;
    } catch {
      problems.push(`cannot stat game file: ${rel}`);
    }
  }
  if (gameBytes > CAPS.game_max_bytes) {
    problems.push(`game bytes ${gameBytes} > cap ${CAPS.game_max_bytes}`);
  }
  try {
    const indexSize = statSync(join(gameDir, "index.html")).size;
    if (indexSize > INDEX_HTML_MAX_BYTES) {
      problems.push(`index.html ${indexSize} > cap ${INDEX_HTML_MAX_BYTES}`);
    }
  } catch {
    problems.push("game/index.html missing");
  }
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((n) => !n.startsWith(".")).sort();
  } catch {
    problems.push("screenshots/ missing");
  }
  if (shots.length > DOSSIER_MAX_IMAGES) {
    problems.push(`screenshots ${shots.length} > cap ${DOSSIER_MAX_IMAGES}`);
  }
  for (const name of shots) {
    try {
      const size = statSync(join(shotsDir, name)).size;
      if (size > CAPS.screenshots.max_bytes) {
        problems.push(`screenshot ${name} ${size} > cap ${CAPS.screenshots.max_bytes}`);
      }
    } catch {
      problems.push(`cannot stat screenshot: ${name}`);
    }
  }
  return problems;
}

function copyTree(srcDir: string, destDir: string): void {
  mkdirSync(destDir, { recursive: true });
  let entries: string[] = [];
  try {
    entries = readdirSync(srcDir);
  } catch {
    return;
  }
  for (const name of entries.sort()) {
    const src = join(srcDir, name);
    const dest = join(destDir, name);
    let st;
    try {
      st = statSync(src);
    } catch {
      continue;
    }
    if (st.isDirectory()) copyTree(src, dest);
    else if (st.isFile()) {
      try {
        copyFileSync(src, dest);
      } catch {
        // Satu file gagal disalin tidak boleh menggagalkan penyerahan.
      }
    }
  }
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const repoRoot = resolve(here);
  const gameDir = join(repoRoot, "game");
  const shotsDir = join(repoRoot, "screenshots");
  const outDir = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");

  try {
    mkdirSync(outDir, { recursive: true });
  } catch (err) {
    console.error("cannot create output dir:", err);
    process.exit(1);
  }

  copyTree(gameDir, join(outDir, "game"));
  copyTree(shotsDir, join(outDir, "screenshots"));

  let dossier: unknown;
  try {
    dossier = buildDossier(join(outDir), CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error("REFUSAL: buildDossier menolak dossier:");
      console.error(`  code: ${err.code}`);
      console.error(`  message: ${err.message}`);
      const problems = checkCaps(join(outDir, "game"), join(outDir, "screenshots"));
      if (problems.length > 0) {
        console.error("  cap check:");
        for (const p of problems) console.error(`    - ${p}`);
      } else {
        console.error("  cap check: semua cap lokal lolos; lihat pesan DossierError di atas.");
      }
      process.exit(1);
    }
    throw err;
  }

  let dossierText: string;
  if (typeof dossier === "string") dossierText = dossier;
  else if (dossier instanceof Uint8Array) dossierText = Buffer.from(dossier).toString("utf8");
  else dossierText = JSON.stringify(dossier);
  if (Buffer.byteLength(dossierText, "utf8") > DOSSIER_MAX_BYTES) {
    console.error(`REFUSAL: dossier ${Buffer.byteLength(dossierText, "utf8")} bytes > cap ${DOSSIER_MAX_BYTES}`);
    process.exit(1);
  }
  try {
    writeFileSync(join(outDir, "dossier.json"), dossierText);
  } catch (err) {
    console.error("cannot write dossier.json:", err);
    process.exit(1);
  }
  console.log(`wrote ${join(outDir, "dossier.json")} (${Buffer.byteLength(dossierText, "utf8")} bytes)`);
}

main();

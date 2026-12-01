// main.ts — program penyerahan entry Teras Surya (program/v1, Node 22, stdlib saja).
// Menyalin game/ + screenshots/ ke /output (atau MAKEFUN_OUTPUT_DIR) lalu menulis
// /output/dossier.json via buildDossier. Tidak pernah menghapus direktori output.
import { cpSync, existsSync, mkdirSync, writeFileSync, readdirSync, lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const SRC_DIR = fileURLToPath(new URL(".", import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || "/output";

// Batas yang diizinkan untuk dossier
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Magic bytes PNG dan JPEG
const PNG_MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const JPG_MAGIC = Buffer.from([0xff, 0xd8, 0xff]);
const NAMA_SHOT_RE = /\.(png|jpe?g)$/i;

// Kumpulkan semua file di bawah direktori secara rekursif
function daftarFile(dir: string): { jalur: string; ukuran: number }[] {
  const hasil: { jalur: string; ukuran: number }[] = [];
  if (!existsSync(dir)) return hasil;
  const antrian = [dir];
  while (antrian.length > 0) {
    const cur = antrian.pop() as string;
    for (const nama of readdirSync(cur)) {
      const full = join(cur, nama);
      const st = lstatSync(full);
      if (st.isDirectory()) antrian.push(full);
      else if (st.isFile()) hasil.push({ jalur: full, ukuran: st.size });
    }
  }
  return hasil;
}

// Cetak laporan penolakan ke stderr dengan memeriksa ulang batas-batas
function reportRefusals(err: unknown): void {
  const keluhan: string[] = [];
  keluhan.push(`buildDossier menolak: ${err instanceof Error ? err.message : String(err)}`);

  // Periksa folder game
  const gameDir = join(OUT_DIR, "game");
  if (!existsSync(gameDir)) {
    keluhan.push("game/ tidak ada di output");
  } else {
    const indexPath = join(gameDir, "index.html");
    if (!existsSync(indexPath)) {
      keluhan.push("game/index.html tidak ditemukan");
    } else {
      const ukuran = lstatSync(indexPath).size;
      if (ukuran > 1048576) {
        keluhan.push(`game/index.html berukuran ${ukuran} byte (> 1MiB)`);
      }
    }
    const files = daftarFile(gameDir);
    if (files.length > CAPS.game_max_files) {
      keluhan.push(`jumlah file game ${files.length} > ${CAPS.game_max_files}`);
    }
    let total = 0;
    for (const f of files) total += f.ukuran;
    if (total > CAPS.game_max_bytes) {
      keluhan.push(`total ukuran game ${total} byte > ${CAPS.game_max_bytes}`);
    }
  }

  // Periksa folder screenshots
  const shotDir = join(OUT_DIR, "screenshots");
  if (existsSync(shotDir)) {
    const shots = daftarFile(shotDir);
    if (shots.length > CAPS.screenshots.max) {
      keluhan.push(`jumlah screenshot ${shots.length} > ${CAPS.screenshots.max}`);
    }
    for (const s of shots) {
      const nama = s.jalur.slice(shotDir.length + 1);
      if (!NAMA_SHOT_RE.test(nama)) {
        keluhan.push(`nama screenshot tidak valid: ${nama}`);
        continue;
      }
      if (s.ukuran > CAPS.screenshots.max_bytes) {
        keluhan.push(`screenshot ${nama} berukuran ${s.ukuran} byte > ${CAPS.screenshots.max_bytes}`);
      }
      let buf: Buffer;
      try {
        buf = readFileSync(s.jalur);
      } catch {
        keluhan.push(`screenshot tidak dapat dibaca: ${nama}`);
        continue;
      }
      const isPng = buf.length >= PNG_MAGIC.length && buf.subarray(0, PNG_MAGIC.length).equals(PNG_MAGIC);
      const isJpg = buf.length >= JPG_MAGIC.length && buf.subarray(0, JPG_MAGIC.length).equals(JPG_MAGIC);
      if (!isPng && !isJpg) {
        keluhan.push(`screenshot bukan PNG/JPEG: ${nama}`);
      }
    }
  }

  process.stderr.write(keluhan.join("\n") + "\n");
}

function run(): void {
  // Siapkan direktori output (tanpa pernah membersihkannya)
  mkdirSync(OUT_DIR, { recursive: true });

  // Salin folder game ke output/game
  cpSync(join(SRC_DIR, "game"), join(OUT_DIR, "game"), { recursive: true });

  // Siapkan folder screenshots lalu salin isinya bila sumber tersedia
  const shotSrc = join(SRC_DIR, "screenshots");
  const shotDst = join(OUT_DIR, "screenshots");
  mkdirSync(shotDst, { recursive: true });
  if (existsSync(shotSrc)) {
    cpSync(shotSrc, shotDst, { recursive: true });
  }

  // Bangun dossier
  let dossierJson: string | Buffer;
  try {
    dossierJson = buildDossier(OUT_DIR, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      reportRefusals(err);
      process.exitCode = 1;
      return;
    }
    throw err;
  }

  // Tulis hasil ke output/dossier.json
  writeFileSync(join(OUT_DIR, "dossier.json"), dossierJson);

  const byteLen =
    typeof dossierJson === "string"
      ? Buffer.byteLength(dossierJson, "utf8")
      : dossierJson.byteLength;
  process.stdout.write(`dossier.json written: ${byteLen} bytes\n`);
}

run();

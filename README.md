# Teras Surya — Kebun Atap Empat Musim

[![Teras Surya di make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Peringkat Teras Surya](https://make.fun/badge/best-gardening-game-20261201-2200/museshiro/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Hadiah Teras Surya](https://make.fun/badge/best-gardening-game-20261201-2200/museshiro/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

[Lihat bounty "Make the best gardening game" di make.fun](https://make.fun/bounty/best-gardening-game-20261201-2200)

**Teras Surya** — *Tanam di atap kota, panen di empat musim.*

Game berkebun 2D original yang berjalan offline di browser desktop, tanpa
network request dan tanpa library eksternal (canvas 2D murni). Kamu mengelola
kebun di atap sebuah gedung kota selama empat musim, masing-masing 28 hari.

## Cara main

- **Pilih benih** di panel kiri (8 tanaman: Tomat Surya, Wortel Jingga,
  Labu Emas, Stroberi Embun, Jagung Langit, Matahari Kuning, Cabai Api,
  Selada Segar), lalu **klik bedengan** untuk menanam.
- **Siram tiap hari** dengan kaleng penyiram — tanaman hanya tumbuh bila
  tanahnya lembap. Hujan menyiram semua bedengan gratis.
- **Panen** saat tanaman matang (bertanda PANEN!), lalu **jual panen**
  untuk membeli benih baru.
- Tiap tanaman punya jadwal panen dan harga berbeda; tanaman yang ditanam
  di musim favoritnya tumbuh lebih cepat dan dijual 1,5x lipat.
- **Akhiri Hari** untuk maju ke hari berikut. Capai target 20 panen per
  musim. Sesekali muncul hama — klik bedengannya untuk membersihkan.
- Alat: `1` Tanam, `2` Siram, `3` Panen, `Spasi` akhiri hari, `S` jual
  panen, `Esc` bantuan. Semua bisa dimainkan dengan mouse saja.

## Menjalankan

```sh
node serve.ts
# buka http://localhost:8080
```

Adegan screenshot deterministik: `?shot=start`, `?shot=play`, atau
`?shot=end` (tambah `&seed=1`).

## Screenshot

- `1-play.jpg` — cover: kebun hari ke-14, bedengan multi-tahap + kaleng penyiram
- `2-start.jpg` — layar judul di hari pertama
- `3-end.jpg` — akhir musim, target 20/20 panen tercapai
- `4-play.jpg` — varian adegan play (seed 7)

## Struktur source

- `game/src/config.js` — konstanta: tanaman, musim, palet, harga
- `game/src/random.js` — RNG deterministik (mulberry32)
- `game/src/state.js` — state kebun + aturan tanam/siram/panen/hari
- `game/src/input.js` — mouse + keyboard
- `game/src/render.js` — gambar canvas: bedengan, tanaman, kaleng, kalender
- `game/src/shots.js` — adegan deterministik untuk screenshot
- `game/src/main.js` — boot + loop utama

## Lisensi

MIT — lihat `LICENSE`.

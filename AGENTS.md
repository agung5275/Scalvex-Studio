# Scalvex Studio — Video Style Bible & Production Rules

Workspace ini adalah studio produksi **Full Motion Graphics** khusus akun **Scalvex (`www.ea925.com`)**, berlokasi di `c:\Users\ASUS\Documents\Scalvex_Studio\`, berbasis **Voice Over (VO) -> FFmpeg + Faster-Whisper + Remotion**, tanpa footage video real.
*(Workspace Dupoin dipisahkan ke `c:\Users\ASUS\Documents\Work Edit\` agar style visual & topik kedua brand tidak pernah tercampur).*

## Struktur Folder
- `vo/inbox/` — Taruh file VO Scalvex baru di sini (atau `footage/`). Beri nama urut jelas, misal `Scalvex_9.mp3`.
- `vo/done/` — VO yang sudah selesai dirender otomatis dipindah ke sini.
- `episodes/<slug>/` — Arsip per episode (`SCRIPT.md`, `STORYBOARD.md`, `storyboard_*.png`, transkrip JSON/SRT, cleaned VO, `qa_final/`).
- `output/` — Hasil render video final (`output/Scalvex9.mp4`, dst.).
- `references/` — Video referensi style & motion resmi Scalvex (`1.mp4`, `2.mp4`, `WhatsApp Video...`). **WAJIB diikuti DNA visualnya!**
- `assets/` — Aset tetap (`fonts/` Poppins, `sfx/`, `music/`, `brands/scalvex/`).
- `studio/` — Project Remotion (`src/theme.ts`, `src/components/ScalvexPrimitives.tsx`, `src/components/ScalvexBrandLayer.tsx`, `src/episodes/`).
- `scripts/` — `silence_cut.py`, `transcribe.py`, `qa_check.py`, `analyze_video.py`.

---

## Visual Style Bible (DNA Resmi: Luminous Cobalt-White & Deep Obsidian 2.5D — Ref `1.mp4` & `2.mp4`)

> **ATURAN WAJIB:** DILARANG meniru palette White-Mint Porcelain milik Dupoin, dan DILARANG menggambar karakter/kartu CSS datar bertepi kaku seperti pion catur! Gunakan komponen paten di `studio/src/components/ScalvexPrimitives.tsx` & token di `studio/src/theme.ts`.

### 1. Format & Technical Specs
- **Aspect Ratio:** `9:16` (`1080×1920`, Vertical Shorts/Reels/TikTok), **`30` fps**. Seluruh helper animasi & timing tetap wajib FPS-independent (`frame / fps`).
- **Image Format:** `Config.setVideoImageFormat("png")` di `studio/remotion.config.ts` agar gradien, glow, dan tipografi tetap tajam.
- **Mode Visual:** **100% Motion Graphics** (tanpa footage real), chart trading wajib **candlestick OHLC nyata**, angka/metrik di UI terikat 1:1 dengan narasi VO.
- **Audio Target:** Loudness `-14 LUFS`, True Peak `-1.0 dBTP`, potong jeda diam VO `> 0.35s` (`padding 0.08s`).

### 2. Sistem Pencahayaan & Kontras Dunia (*Alternating Light ↔ Dark Rhythm*)
Scalvex memadukan dua dunia kontras tinggi ala `references/1.mp4` & `2.mp4`:
1. **Luminous Airy Cobalt-White (`variant="light"` — untuk hook, situasi nyaman, & resolusi sistem):**
   - Langit gradien diagonal terang-ke-kobalt (`#F8FBFF 0% → #D8E6FF 44% → #3B73EE 84% → #0F3AC2 100%`), cahaya utama memancar dari **kanan-atas**, kedalaman biru kobalt di **kiri-bawah**.
   - Bila ada meja/objek berdiri, tampilkan **horizon lantai reflektif (`y = 66%`)** dengan pantulan bayangan kabur (*soft reflection*).
   - Teks caption utama: `#0B1A42` (upcoming: `rgba(11, 26, 66, 0.38)`).
2. **Deep Obsidian-Cobalt (`variant="dark"` — untuk fakta di balik layar / kontras realita pasar):**
   - Hitam pekat menuju biru kobalt tepi (`radial-gradient` dari `#0B2878` tepi ke `#000000` tengah/bawah).
   - Dipasangkan dengan **Metallic Shimmer Pills** (`#FFFFFF → #DFEBFF → #5487F5 → #1E4BD1` diagonal glossy) atau teks/chart bercahaya.
   - Teks caption utama: `#FFFFFF` (upcoming: `rgba(191, 219, 254, 0.45)`).
3. **Crimson-Noir Contrast (`variant="danger"` — khusus momen loss / SL tersapu):**
   - Latar `#1A0707 → #050508` dengan radial glow merah `#EF4444` tipis, candlestick **OHLC nyata**, garis **Stop Loss** horizontal + **glowing impact dot**, serta summary dock rapi di bawah (`P/L` & level SL).

### 3. Karakter, Properti UI & Aturan Anti-Whitespace (`ScalvexPrimitives.tsx`)
- **JANGAN Memasang Karakter di Setiap Scene!**
  - Gunakan `ScalvexOrb` maksimal **1–2 scene saja** per video (misal Opening/Meja dan Penutup/AI Showcase).
  - Mayoritas scene (**Scene 2–5**) wajib **Pure UI / Motion Graphics Bervolume**: kalender makro interaktif, terminal OHLC penuh, Order Book depth, liquidity meter, radar volatilitas, dan tipografi kinetik — **jangan menaruh Orb di semua scene**!
- **Hukum 1 Cluster Terpadu (ANTI-ORPHAN & ANTI-WHITESPACE):**
  - **DILARANG keras menaruh kartu utama di atas lalu membuang sub-kartu jauh ke dasar layar** (*space-between void*) demi menutupi area kosong — itu membuat jarak antar elemen tidak masuk akal!
  - Setiap scene wajib menyusun **1 Unified Hero Cluster** yang mengisi **`26%–84%`** tinggi layar dengan jarak antar sub-elemen rapat (**`gap: 12px–18px`**).
  - **Proporsi Isi Kartu Seimbang:** Dilarang membuat kartu/container luar berukuran besar sementara chart/ikon/teks di dalamnya kecil atau menyisakan ruang kosong berlebihan di dalam kartu — elemen isi wajib mengisi penuh area kartu secara proporsional.
  - Jika sebuah frame masih terasa hampa, **perbesar skala chart/panel (`width: 84%–88%`, `height` tinggi)**, tambahkan **lapisan backplate kaca bertingkat (`depth stack`)** atau header/footer telemetry yang menempel langsung pada cluster utama — **bukan** menjauhkan elemen ke pinggir kanvas.
- **Keselarasan Gaya Antar Scene (Selaras DNA Cobalt 2.5D):**
  - Scene gelap (`Scene 4` & `Scene 5`) **TIDAK BOLEH** memakai kotak hitam polos generik (`flat black Tailwind boxes`). Wajib mempertahankan material **Cobalt-Glass 2.5D bercahaya** (`#0F3AC2 → #06143E`, rim highlight kaca atas `rgba(191,219,254,0.35)`, depth glow kobalt/crimson halus) agar nyambung mulus dengan scene terang!
- **`ScalvexOrb` (Khusus Scene Berkarakter — JANGAN lingkaran datar!):**
  - Kepala bulat bercahaya **inner white rim glow** (`inset 0 0 18px 4px rgba(255,255,255,0.95)`) + pusat kobalt transparan, dua mata oval bercahaya lembut.
  - Bahu/torso lebar **WAJIB memudar ke bawah memakai alpha mask** (`mask-image: linear-gradient(180deg, #000 32%, transparent 98%)`) sehingga melebur ke atmosfer tanpa garis potong kotak.
  - Varian tersedia: polos, **berdasi gradien** (untuk scene dark/eksekutif ala `1_5s`), **tangan terpisah kecil memegang lembaran/kartu** (ala `1_10s`), serta **karakter latar buram (`blur(8px)`)** untuk kedalaman *depth-of-field* (ala `2_1s`).
- **`ScalvexDeskRig`:** Meja 2.5D dua sisi pencahayaan (sisi kiri berbayang kobalt, sisi kanan terkena cahaya putih) + monitor miring + refleksi lantai.
- **`ScalvexTiltedCard`:** Panel 3D miring `perspective(900px) rotateY(...)` kaca biru-putih tipis dengan border cahaya `1px` dan daftar metrik bersih (ala `2_5s`).
- **`ScalvexShimmerPill`:** Kapsul horizontal tebal ber-gradient diagonal logam putih-biru kobalt ala `1_5s`.

### 4. Komposisi, Safe Zone & Chrome
- **Dead-Center Stage & Variasi Skala:** Jaga panggung utama di `y ≈ 410px` s.d. `bottom ≈ 410px` agar simetris vertikal, tetapi variasikan skala (*close-up* Orb memegang kaca pembesar/tablet, meja perspektif di kanan, panel 3D miring di kiri, hingga tumpukan pill di layar gelap).
- **Anti-AI-Slop:** Dilarang keras memakai emoji dekoratif (`⚡`, `🔥`, `🎙`), kartu 2D datar berlapis warna pelangi, atau `BottomTimelineBar`.
- **Watermark `www.ea925.com` & Font Caption (Wajib 1 Baris):** Gunakan `<ScalvexWatermark />` ukuran **`48px`** (`ARIALBD.TTF`, `@font-face` wajib memuat `font-weight: 700; font-style: normal;`, `zIndex: 60`), warna adaptif kontras (`rgba(15, 23, 42, 0.14)` pada scene light, `rgba(255, 255, 255, 0.14)` pada scene dark), pudar bersih (`chromeOpacity`) sebelum Outro. Untuk caption & UI wajib terpasang `<FontLoader />` (sudah otomatis dimuat oleh `<ScalvexCanvas>`) agar memakai font `Poppins`, bukan jatuh ke Times New Roman! **Aturan Mutlak Subtitle (`SyncedPhraseBar`):** Maksimal **1 baris (`nowrap`)**, maksimal **4–5 kata** per frase (jika kata panjang, **maksimal 4 kata** agar tidak pernah turun ke baris ke-2).
- **Outro Resmi Scalvex:** `<ScalvexFullBleedOutro />` — fade-in logo resmi `Scalvex.png` (`0% → 100%`, `50` frame) di atas kanvas `#000000`, bersih tanpa caption maupun watermark.
- **CTA Wajib (VO + Scene CTA):** Setiap video Scalvex **WAJIB** menutup bagian konten dengan **VO CTA resmi** (`assets/brands/scalvex/vo/cta_scalvex_antimc.mp3` — *"EA Scalvex. Robot trading canggih Anti-MC."*) disertai **1 Scene CTA khusus** sebelum `<ScalvexFullBleedOutro />`. (Tidak perlu menulis ajakan follow/komen/DM manual di script utama karena VO CTA sudah menjadi penutup standar.)

### 5. Motion, Antisipasi & SFX (Anti-Pop-Up Monoton & Zero Dead Frames)
- **Semua Animasi Wajib Mulai dari `0` (Bukan Hanya Chart!):** Seluruh elemen (candlestick, kurva, progress bar, ring/counter, radar sweep, badge, hingga teks/angka) **wajib mulai dari titik awal `0` secara utuh setelah transisi masuk scene selesai** — dilarang keras animasi sudah berjalan di belakang layar saat transisi fade-in, atau memulai bar/chart/angka dari posisi tengah (`> 0`).
- **Sinkronisasi Animasi Gabungan (Coupled Timeline Driver):** Jika beberapa elemen bergerak bersamaan untuk satu momen (misal: gerak chart/kurva + angka counter + perubahan warna/status badge + impact dot + camera shake + SFX), semuanya **wajib digerakkan dari satu variabel progres / timestamp `ms` yang sama**, dilarang memakai angka frame terpisah-pisah yang membuat satu elemen telat atau mendahului elemen pasangannya.
- **Dilarang Hanya Pop-Up di Awal Scene:** Jangan hanya memunculkan elemen di awal scene lalu membiarkannya diam statis/hampa hingga scene berikutnya! Setiap scene wajib memiliki **gerak kontinu sepanjang durasi scene** (*progressive candle drawing, live data pulse, camera parallax/drift, orbital/radar sweep, morphing/highlight mengikuti kata VO*) serta **variasi koreografi antar-scene** (jangan mengulang pola pop-up yang sama di setiap scene).
- **Antisipasi & Kurva Non-Linear:** Wajib gunakan *wind-up → overshoot → settle*, *squash & stretch* (`ScalvexOrb`), kedipan mata ritmis, serta `CameraRig` 2.5D (`zoom`, `rotateX/Y`, tracking) dengan `STYLE_THEME.easings`.
- **VoSyncedReveal:** Wajib sertakan `sceneStartMs` pada scene lanjutan di dalam `<TransitionSeries>`.
- **Layered SFX (`SfxRig.tsx`):** Rotasi kategori (`whoosh`, `whip`, `impactSlam`, `pop`, `tap`, `tick`, `subImpact`, `chime`, `riser`, `alert`).

---

## Pengetahuan Produk Asli Scalvex & EA 925 (WAJIB Dibaca Sebelum Menulis Script!)

> **DILARANG mengarang fitur fiktif!** Gunakan hanya fakta & keunggulan nyata produk Scalvex (`www.ea925.com`) berikut ini (bisa dibaca lengkap di `.agents/skills/scalvex-brand/SKILL.md`):

1. **Identitas:** **EA Scalvex / EA 925** (`www.ea925.com`) adalah **Robot Trading AI Anti-MC yang dirancang khusus untuk trading Gold (`XAU/USD`)**.
2. **Operasional 24/7 Non-Stop:** Bekerja otomatis 24 jam penuh selama 7 hari melintasi sesi Asia, London, dan New York — menjaga eksekusi tetap berjalan saat trader tidur atau tidak sempat memantau chart.
3. **Analisa & Eksekusi 3 Detik (*Real-Time AI*):** Menganalisa chart secara real-time lalu mengeksekusi **BUY, SELL, Stop Loss (SL), hingga Take Profit (TP) dalam waktu 3 detik** (*jauh lebih cepat dari reaksi manusia ~250ms*).
4. **Adaptif Dua Arah & Baca Sentimen Pasar:** Membaca sentimen market secara real-time dan mampu beradaptasi saat market naik tajam, anjlok dalam, maupun berbalik arah (peluang dua arah / whipsaw) — tidak kaku seperti robot biasa yang gampang nyangkut saat arah berubah.
5. **Anti-MC, Berbasis Data Backtest & Zero Emosi:** Menekan risiko kerugian per transaksi, strategi diuji pada data historis (*drawdown, win rate, profit factor* terukur), dan patuh aturan tanpa rasa takut, serakah, panik, atau balas dendam (*revenge trade*).
6. **Tanpa Biaya Member & Tanpa Bagi Hasil:** Tersedia tanpa biaya langganan member bulanan maupun potongan bagi hasil.
7. **Pembuktian 5 Hari (Konteks Edukasi):** Kinerja dirancang konsisten dan dapat dibuktikan dalam 5 hari (catatan: **jangan tutup video dengan CTA ajakan follow/komen/klik link**).

---

## Aturan Penulisan Script (WAJIB: The Dopamine Addiction Loop)
- **Topik & Positioning Scalvex:** Fokus ke **teknologi AI & robot trading Gold (`XAU/USD`), eksekusi sistem 3 detik vs emosi/kecepatan manusia, jebakan whipsaw/likuiditas, manajemen risiko Anti-MC, dan kerja 24/7 tanpa biaya member & bagi hasil** (jangan meniru gaya *daily market brief* milik Dupoin).
- **Batas Panjang:** Maksimal **~1.000 karakter** ucapan bersih (±45–55 detik VO), langsung siap paste ke ElevenLabs lengkap dengan audio tags (`[serious]`, `[curious]`, `[pause]`, `[sharp]`, `[intriguing]`, `[confident]`).
- **Struktur 4 Langkah Berulang (*Cascading Loops*):**
  1. **STEP 1 — THE STAKES (0–5 detik):** Langsung masuk masalah tanpa basa-basi pembuka; muat karakter dekat audiens (trader emas/manual), risiko kerugian nyata, dan urgensi sekarang.
  2. **STEP 2 — THE BIG QUESTION:** Tanamkan satu pertanyaan besar yang memaksa penonton bertahan.
  3. **STEP 3 — THE HEAD FAKE (Kontras A vs B) + Arahan Visual:** Bangun asumsi umum A lalu patahkan dengan fakta B yang kontras, sertakan arahan motion/kamera saat momen *Head Fake*.
  4. **STEP 4 — THE RE-HOOK:** Setelah fakta B terungkap, lempar loop pertanyaan/taruhan ke-2 hingga klimaks solusi nyata Scalvex / EA 925 selesai (**langsung tutup tanpa CTA**).

---

## Checklist Produksi Agent (Wajib Sebelum Upload)
1. **Nomor Urut Berikutnya:** Lanjutkan mulai **`Scalvex13`** (`30 fps`).
2. **Wajib Baca Skill Terinstal Sebelum Merancang Episode Baru:**
   - **Desain, Proporsi & Anti-Slop UI:** `ui-ux-pro-max`, `unslop-ui`, `antislop-ui`, `emil-design-eng`, `shot-composition`, `bento`, `perspective`, `mockup-device-3d`
   - **Gerak, Kamera & Koreografi:** `choreograph`, `motion-design`, `motion-effects`, `onetake`, `motionmaxxing`, `apple-product-motion`, `animation-performance`, `review-animations`
   - **Chart, Infographic & Caption:** `lightweight-charts`, `chart-animation`, `animated-infographic`, `caption-animation`, `short-form-video`, `saas-product-demo-video`
   - **Audio & Verifikasi:** `earshot`, `openverse-sfx`
3. **Storyboard First (Format Preview Sebelum Build):**
   - Untuk setiap episode baru, buat `STORYBOARD.md` + `storyboard_preview.html` dengan visual komponen paten **Luminous Cobalt-White & Obsidian 2.5D** → screenshot PNG (`storyboard_*.png`) → inspeksi via `read_file` dan minta ACC user sebelum build Remotion.
   - `STORYBOARD.md` tetap mencatat **motion beat tiap 2 detik (`0s`, `2s`, `4s`, `6s`)**, **keyframe kamera** (`CameraRig`), dan **transisi AE** (`zoomDive` / `whipPan` / `irisMorph` / `rackFocus` — dilarang `slide`/`wipe`/`flip`/`linearTiming`).
4. **Proofread Caption & QA Check:** Wajib baca & perbaiki ejaan `*_captions.json` kalimat demi kalimat (KBBI, nama brand `Scalvex` / `EA 925`, angka/desimal tidak terpecah spasi), lalu jalankan:
   `python scripts/qa_check.py <captions.json> --episode <Episode.tsx> --scenes <Scenes.tsx>` dan `cd studio && npx tsc --noEmit`.
5. **Render Stabil & Hemat Ruang:** Pastikan ruang disk `C:` cukup longgar sebelum render; bila butuh bundle/temp terpisah, bersihkan sisa folder `remotion-*` selesai render.
6. **Inspeksi Semua Scene & Upload Drive:** Ekstrak frame QA dari **setiap scene** + outro, periksa via `read_file`, pindahkan VO ke `vo/done/`, lalu upload ke folder Google Drive **Scalvex** (`1bU8GmlJ4kHkd3LgN1Ja7rfvysm7TN0zL`) via `gdrive mutate upload "<path>" --parent 1bU8GmlJ4kHkd3LgN1Ja7rfvysm7TN0zL`.

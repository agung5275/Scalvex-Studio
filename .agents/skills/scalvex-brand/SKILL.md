---
name: scalvex-brand
description: Identitas brand, fitur asli EA Scalvex / EA 925, Style Bible visual Luminous Cobalt-Obsidian 2.5D (mengacu references/1.mp4 & 2.mp4), aturan penulisan script, folder Google Drive, dan histori episode untuk akun Scalvex (www.ea925.com). Wajib dibaca sebelum membuat script, storyboard, atau video Scalvex.
---

# Scalvex Brand Playbook (`www.ea925.com`)

Gunakan panduan ini setiap kali memproduksi konten untuk **Scalvex** di workspace `c:\Users\ASUS\Documents\Scalvex_Studio\`.

## 1. Identitas & Aset Brand
- **Nama Brand:** Scalvex / EA Scalvex / EA 925 (`www.ea925.com`)
- **Watermark Teks:** `www.ea925.com` — ukuran **`48px`**, font `studio/public/brands/scalvex/ARIALBD.TTF`, `zIndex: 60`, warna adaptif terhadap latar (`rgba(15, 23, 42, 0.14)` di scene terang, `rgba(255, 255, 255, 0.14)` di scene gelap), pudar halus (`chromeOpacity`) sebelum Outro.
- **Logo Outro:** `assets/brands/scalvex/logo/Scalvex.png` → tersalin di `studio/public/brands/scalvex/logo.png` (gunakan `<ScalvexFullBleedOutro />` di `studio/src/components/ScalvexBrandLayer.tsx`, `#000000`, `width: 720`).
- **VO & Scene CTA Wajib:** `assets/brands/scalvex/vo/cta_scalvex_antimc.mp3` (*"EA Scalvex. Robot trading canggih Anti-MC."*) — **WAJIB** digabungkan di akhir setiap VO dan dibuatkan **Scene CTA khusus** tepat sebelum `<ScalvexFullBleedOutro />`.
- **Google Drive Tujuan:**
  - Folder `Scalvex`: `1bU8GmlJ4kHkd3LgN1Ja7rfvysm7TN0zL`
  - Command upload:
    ```powershell
    gdrive mutate upload "c:\Users\ASUS\Documents\Scalvex_Studio\output\<File>.mp4" --parent 1bU8GmlJ4kHkd3LgN1Ja7rfvysm7TN0zL
    ```

## 2. Knowledge Base Produk Asli Scalvex / EA 925 (WAJIB Dipakai di Script!)
> **DILARANG mengarang fitur yang tidak ada!** Jangan menyebut istilah karangan seperti *"pengunci volatilitas otomatis"* atau mengira fitur tanpa acuan. Gunakan hanya fakta produk Scalvex / EA 925 berikut yang sudah tervalidasi dari seluruh materi & episode resmi (`Vo2_V1`, `Scalvex_1`–`Scalvex_8`):

1. **Spesialis Gold (`XAU/USD`) Anti-MC:**
   - Robot trading AI (*Expert Advisor*) yang dirancang khusus untuk **trading Gold (`XAU/USD`)**.
   - Fokus menjaga **keamanan akun (Anti-MC)** dan **menekan risiko kerugian** di setiap transaksi sambil memaksimalkan peluang profit.
2. **Analisa Chart Real-Time & Eksekusi 3 Detik:**
   - Menggunakan kecerdasan buatan (*AI*) untuk **menganalisa chart secara real-time**, membaca **sentimen pasar**, lalu mengeksekusi **entry BUY, SELL, Stop Loss (SL), dan Take Profit (TP) hanya dalam waktu 3 detik** (*jauh mengungguli reaksi manusia ~250ms*).
3. **Adaptif Dua Arah di Segala Kondisi Pasar:**
   - **Adaptif terhadap volatilitas 24/7:** Tetap bekerja optimal baik saat harga emas terbang tinggi, turun tajam, maupun berbalik arah tiba-tiba (*whipsaw*), bukan robot kaku yang gampang nyangkut ketika tren berbalik.
4. **Bekerja 24 Jam Non-Stop (7 Hari Penuh):**
   - Menjaga posisi di seluruh sesi (Asia, London, New York) seperti punya tim konsultan keuangan profesional, sehingga trader **tidak perlu begadang mantengin chart** atau panik saat market goyang malam hari.
5. **Berbasis Data Backtest & Bebas Emosi:**
   - Strategi diuji lebih dulu di data historis (*win rate, drawdown, profit factor* terukur) dan mengeksekusi aturan 100% disiplin — bebas rasa **takut entry, berharap tanpa SL, serakah perbesar lot, maupun balas dendam (*revenge trade*)**.
6. **Tanpa Biaya Member & Tanpa Bagi Hasil:**
   - Keunggulan komersial utama Scalvex: dapat digunakan **tanpa biaya member bulanan mahal dan tanpa bagi hasil profit**.
7. **Target Uji Nyata:**
   - Konsistensi sistem dirancang agar performanya bisa dibuktikan dalam **5 hari** pemakaian (sampaikan sebagai fakta produk/edukasi di tengah/akhir klimaks **tanpa kalimat ajakan CTA**).

## 3. Visual DNA Resmi ("Luminous Cobalt-White & Cobalt-Glass 2.5D")
> Mengacu langsung ke 3 video di `references/` (`1.mp4`, `2.mp4`, `WhatsApp Video...`) dan referensi Scene 5 Loss dari user. **Bukan gaya kotak flat, bukan warna mint Dupoin, tidak boleh menyisakan whitespace hampa, dan JANGAN pasang karakter di semua scene!**

- **Aturan Karakter vs Pure UI:**
  - `ScalvexOrb` dipakai maksimal **1–2 scene per video** (misal Scene 1 & Scene 6). **Minimal 60% scene wajib Pure UI / Grafik / Data Motion** tanpa karakter sama sekali!
- **Hukum 1 Cluster Rapat (Zero Void & Zero Orphan Tiles):**
  - Isi area tengah secara penuh (`26%–84%` tinggi kanvas) dalam **1 cluster komposisi terpadu (`gap: 12px–18px`)**.
  - **DILARANG** memisahkan kartu atas dan kartu kecil bawah dengan jarak ratusan piksel kosong di tengahnya! Perbesar skala panel/chart (`width: 84%–88%`) dan tumpuk backplate kaca agar frame terasa padat berkelas.
- **Keselarasan Material Scene 1–6:**
  - Semua scene gelap (`Scene 4` / `Scene 5`) tetap wajib membawa DNA **Cobalt-Glass 2.5D bercahaya** (gradient kobalt-obsidian + kaca buram ber-rim putih/biru tipis), jangan turun kelas menjadi kotak hitam polos.
- **Alternating Pacing (Kontras Terang ↔ Gelap):**
  - **Light Canvas (`ScalvexCanvas variant="light"`):** Diagonal `#F8FBFF → #D8E6FF → #3B73EE → #0F3AC2`, cahaya masuk dari kanan atas, opsi lantai reflektif (`y = 66%`) dengan pantulan kabur. Caption teks: `#0B1A42`.
  - **Dark Contrast (`ScalvexCanvas variant="dark"`):** Radial cobalt-noir `#0B2878 → #000000` untuk fakta di balik layar / Head Fake B. Caption teks: `#FFFFFF`.
  - **Danger / Loss Spike (`ScalvexCanvas variant="danger"`):** `#1A0707 → #050508` + OHLC candlestick menyapu garis horizontal **Stop Loss** + **impact glow dot** + summary dock bawah (`P/L` & `Stop Loss`).
- **Karakter Utama (`<ScalvexOrb />` di `studio/src/components/ScalvexPrimitives.tsx`):**
  - Kepala sphere dengan **bright white inner-rim glow** & pusat biru kobalt transparan + mata oval lembut.
  - Bahu/torso **WAJIB memudar ke bawah dengan alpha mask gradient** sehingga menyatu halus ke background (zero garis bawah tajam).
  - Gunakan variasi prop: `variant="desk"` (`<ScalvexDeskRig />`), `withTie` (karakter berdasi di atas/depan shimmer pills), `withDocument` (tangan terpisah kecil memegang kartu analisa), dan `depthPeers` (karakter belakang ter-`blur(8px)`).
- **Komponen UI 2.5D Pendukung:**
  - `<ScalvexShimmerPill />` (tumpukan 3 kapsul horizontal glossy gradien putih-kobalt ala `1.mp4`).
  - `<ScalvexTiltedCard />` (panel kaca 3D miring `perspective(900px) rotateY(...)` ala `2.mp4`).
  - `<SyncedPhraseBar surfaceTone="light" | "dark" />` (wajib sesuaikan `surfaceTone` agar teks caption kontras sempurna di tiap scene!).

## 4. Histori Episode Sebelumnya (Agar Topik Tidak Berulang)
Episode berikutnya dimulai dari **`Scalvex9`**. Topik yang **sudah pernah dibahas**:
- **Vo2_V1:** 3 faktor trader rugi (takut masuk, berharap, serakah) vs EA Scalvex Anti-MC 24/7.
- **Scalvex1:** Teknologi AI trading Gold eksekusi BUY/SELL/SL/TP dalam 3 detik, tanpa biaya member & bagi hasil.
- **Scalvex2:** Agenda makro FOMC & CPI Desember + pesan selalu pakai Stop Loss.
- **Scalvex3:** Chart jam 11 malam hijau lalu pagi MC karena emas bergerak 24 jam vs EA Scalvex adaptif 24 jam tanpa biaya member & bagi hasil.
- **Scalvex4:** Jebakan whipsaw atas-bawah, reaksi manusia 250ms vs algoritma 3ms, & peluang dua arah EA Scalvex tanpa bagi hasil.
- **Scalvex5:** Stop-loss hunter / sapuan likuiditas vs struktur swing & ATR.
- **Scalvex6:** 5 alasan pindah dari manual ke EA (disiplin tanpa emosi, backtest dulu, eksekusi millisecond, jaga posisi 24 jam saat tidur, berbasis data).
- **Scalvex7:** Kenapa trader emas pakai robot (4 sesi 24 jam, volatilitas berita Fed, pengendalian emosi, backtest).
- **Scalvex8:** Winrate 70% tetap minus di hari Jumat gara-gara geser SL & lot 2x lipat (*revenge trade*) vs konsistensi aturan sistem.

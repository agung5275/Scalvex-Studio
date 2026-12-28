---
name: cloud-batch-render
description: Pipeline batch paralel khusus Scalvex Studio (www.ea925.com) untuk memproses banyak VO sekaligus, coding paralel subagent, pre-flight QA (case-sensitive staticFile check + tsc), render paralel di GitHub Actions, dan auto-upload Google Drive dengan retry anti-rate-limit.
---

# Cloud Batch Render Playbook (Scalvex Studio)

Gunakan pipeline ini saat memproduksi banyak video Scalvex sekaligus (`>= 2` episode) agar tidak membebani laptop lokal, menjaga kualitas penuh Remotion (`1080×1920`, `30 fps`, `png`, Luminous Cobalt-Obsidian 2.5D), serta mengamankan upload ke Google Drive tanpa gagal rate-limit.

## 1. Aturan Produksi & Brand Scalvex (Wajib)
- Setiap VO wajib dibersihkan jeda diam `> 0.35s` (`pad 0.08s`), digabungkan dengan **VO CTA resmi** `assets/brands/scalvex/vo/cta_scalvex_antimc.mp3` (*"EA Scalvex. Robot trading canggih Anti-MC."*), dan dinormalisasi `-14 LUFS`.
- Setiap episode wajib memiliki **Scene CTA khusus** sebelum `<ScalvexFullBleedOutro />` (`Scalvex.png` di `#000000`), watermark `www.ea925.com` (`48px`), dan caption 1 baris.
- **Coding Paralel Subagent:** Saat mengedit beberapa episode sekaligus, delegasikan tiap episode ke subagent terpisah agar hanya menyentuh file miliknya (`studio/src/components/Scalvex<N>Scenes.tsx` dan `studio/src/episodes/Scalvex_<N>.tsx`). Jangan biarkan dua subagent mengedit `studio/src/Root.tsx` bersamaan — gabungkan registrasi `<Composition>` di `studio/src/Root.tsx` pada tahap akhir setelah semua episode selesai.

## 2. Pre-Flight Wajib Sebelum Push
1. Jalankan `python scripts/qa_check.py <captions.json> --episode <Episode.tsx> --scenes <Scenes.tsx>` pada setiap episode — otomatis memvalidasi:
   - Caption typo & angka terpecah
   - `sceneStartMs` pada setiap `<VoSyncedReveal>` & kecocokan dengan `Sequence from`
   - Larangan preset PPT (`slide`/`wipe`/`flip`) dan `linearTiming`
   - **Case-sensitive `staticFile(...)` check** terhadap `studio/public/` (termasuk `ScalvexBrandLayer.tsx`, `FontLoader.tsx`, `SfxRig.tsx`) agar tidak error 404 di runner Ubuntu Linux.
2. Jalankan `cd studio && npx tsc --noEmit` hingga exit code `0`.
3. Untuk semua perintah git non-interaktif (`push`/`pull`/`credential-manager`), wajib gunakan:
   ```powershell
   $env:GCM_INTERACTIVE = "never"
   $env:GIT_TERMINAL_PROMPT = "0"
   ```
   dan pastikan `git config --global credential.helper` memakai `manager`.

## 3. Render Paralel via GitHub Actions
- Workflow: `.github/workflows/render-remotion.yml`
- Antrian dinamis: `studio/render_queue.json` (`{"episodes": ["Scalvex23", "Scalvex24", ...]}`)
- Jalankan 1 command otomatis:
  ```powershell
  python scripts/cloud_render.py Scalvex23 Scalvex24 --branch render/scalvex-batch --out-dir "output"
  ```
  Script ini melakukan cek `staticFile` case-sensitive, memperbarui `studio/render_queue.json`, menjalankan `npx tsc --noEmit`, push paksa ke branch `render/**`, memantau seluruh job matriks hingga selesai, mengunduh seluruh artefak MP4 ke `output/`, dan memverifikasi stream via `ffprobe`.

## 4. Upload Google Drive Anti-Rate-Limit
Setelah frame QA diperiksa lewat `read_file` dan VO raw dipindahkan ke `vo/done/`, upload semua MP4 ke folder Google Drive **Scalvex** (`1bU8GmlJ4kHkd3LgN1Ja7rfvysm7TN0zL`) memakai:
```powershell
python scripts/drive_upload.py output/Scalvex23.mp4 output/Scalvex24.mp4 --parent 1bU8GmlJ4kHkd3LgN1Ja7rfvysm7TN0zL
```
*(Default jeda `45s` antar file + auto-retry backoff `65s` saat terkena `403 RATE_LIMIT_EXCEEDED`.)*

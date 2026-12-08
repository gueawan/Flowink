<p align="center">
  <img src="./logo.svg" alt="FlowInk Logo" width="88" />
</p>

<h1 align="center">FlowInk</h1>

<p align="center">
  <a href="./package.json"><img src="https://img.shields.io/badge/version-2.0.0-22c55e" alt="Version" /></a>
  <a href="https://flowink-studio.vercel.app/"><img src="https://img.shields.io/badge/site-flowink.vercel.app-0f172a" alt="Site" /></a>
  <a href="#english"><img src="https://img.shields.io/badge/category-Web%20App-2563eb" alt="Category" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/License-CC%20BY%204.0-64748b" alt="License" /></a>
</p>

<p align="center">
  <a href="#bahasa-indonesia">Bahasa Indonesia</a> | <a href="#english">English</a>
</p>

---

## Bahasa Indonesia

FlowInk adalah editor flowchart dan mind map berbasis browser yang berjalan sepenuhnya di sisi klien. Kamu dapat mengetik alur menggunakan teks biasa, menempel sintaks atau JSON hasil AI, maupun mengedit langsung di kanvas tanpa login, server, atau API key.

**Demo Langsung:** `[https://flowink-studio.vercel.app/]`


<img width="1279" height="546" alt="Screenshot 2026-11-29 004531" src="https://github.com/user-attachments/assets/99031482-06fb-4411-bcd7-59c976b7eb2e" />
<img width="1279" height="547" alt="Screenshot 2026-11-29 004555" src="https://github.com/user-attachments/assets/286fc591-1c99-4762-849c-c87db616350d" />
<img width="1279" height="545" alt="Screenshot 2026-11-29 004617" src="https://github.com/user-attachments/assets/fb263a2b-0ef5-40d7-8522-037697a738f7" />


### Pembaruan v2.0.0

* **Menu File Khusus & Konfirmasi Kanvas Baru:** Akses aksi berkas (baru, buka, simpan/ekspor) dalam satu menu File yang rapi, lengkap dengan dialog konfirmasi sebelum mengosongkan kanvas.
* **Fitur Freeline & Freeze Elemen:** Gambar garis bebas (Freeline) langsung di kanvas serta kunci (Freeze) elemen agar tidak tergeser atau berubah secara tidak sengaja saat mengedit.
* **Perombakan Navigasi Mobile:** Pengalaman layar sentuh lebih nyaman dengan navigasi mobile baru berbasis *bottom sheet*.
* **Update Lokalisasi & Ekspor SVG:** Penyempurnaan terjemahan antarmuka multibahasa serta peningkatan hasil ekspor SVG.

### Fitur Utama

* **Sinkronisasi Dua Arah (Teks & Kanvas):** Perubahan di editor teks langsung memperbarui kanvas, begitu juga pengeditan manual di kanvas untuk mode Flowchart maupun Mind Map.
* **Parser Cerdas & Ramah Pemula:** Mendukung penulisan teks polos tanpa kurung, sintaks kurung FlowInk, sintaks standar Mermaid, serta impor JSON otomatis dari AI eksternal.
* **Mode Kanvas Penuh:** Geser dan ubah ukuran bentuk secara bebas, seleksi ganda, perataan (Align & Distribute), duplikat cepat, kotak grup (swimlane), riwayat Undo/Redo, serta Mini-Map navigasi.
* **Perpustakaan Bentuk & Media:** Koleksi bentuk berkategori (Umum, Dasar, Diagram Alir, Panah, ERD, UML, dan Lanjutan), alat teks bebas dengan pilihan font dan gaya kotak, serta unggah atau tempel gambar di dalam maupun di luar bentuk.
* **Kustomisasi Tampilan:** 16+ templat siap pakai, 12 preset tema diagram, pembuat palet warna kustom, transisi mode terang/gelap yang halus, kursor khusus desktop, dan dukungan 12 bahasa antarmuka.
* **Berbagi Tanpa Server:** Bagikan diagram lewat tautan yang memampatkan data langsung ke hash URL (`#flow=...`) menggunakan `lz-string`.
* **Ekspor Multi-Format Lokal:** Unduh langsung ke PNG (skala 1x hingga 3x dengan opsi latar transparan), JPG, WebP, SVG vektor, PDF, serta cadangan proyek `.json`.

### Tata Cara Penggunaan

#### 1. Membuat Diagram dari Teks (Mode Bagi)

Ketik alur pada panel editor di sebelah kiri dan diagram akan dirender secara otomatis di kanvas sebelah kanan.

**Cara Cepat (Teks Polos):**
FlowInk otomatis menebak bentuk dari kata kunci (misalnya akhiran `?` menjadi belah ketupat keputusan, `Mulai`/`Selesai` menjadi kapsul, dan `Database`/`DB` menjadi silinder):

```text
Mulai -> Input Data -> Data Valid? -> Simpan ke Database -> Selesai
```

**Cara Spesifik (Sintaks Kurung & Gaya Panah):**

```text
([Mulai]) -> [/Input Email/]
[/Input Email/] -> {Valid?}
{Valid?} -- Ya --> [(Database)]
{Valid?} -- Tidak -.-> [Tampilkan Error]
[(Database)] ==> ([Selesai])
```

**Daftar Singkat Sintaks:**

* Bentuk: `[Proses]`, `([Mulai/Selesai])`, `{Keputusan}`, `[/Input/Output/]`, `[(Database)]`, `[[Subrutin]]`, `{{Persiapan}}`, `((Konektor))`.
* Garis: `->` (panah padat), `-.->` (putus-putus), `==>` (tebal), `<->` (dua arah), `---` (garis polos), `-- Label -->` (garis berlabel).
* **Integrasi AI:** Klik **Salin Prompt AI** di header editor, tempel ke ChatGPT/Gemini/Claude bersama topik diagrammu, lalu tempel hasilnya lewat tombol **Tempel JSON** atau langsung ke kotak editor.
* **Mode Mind Map:** Pindah ke tab **Mind Map** di bilah atas, lalu ketik daftar berjenjang menggunakan spasi atau tab.

#### 2. Mengedit Manual di Mode Kanvas

Klik tombol **Mode Kanvas** di bilah atas untuk menyembunyikan editor teks dan memperluas area kerja.

1. Pilih alat pada dok sebelah kiri: Pilih/Geser, Geser Kanvas (Hand), Tambah Bentuk (perpustakaan berkategori), Hubungkan Garis, Tambah Grup (Swimlane), Teks Bebas (`T`), atau Tambah Gambar.
2. Klik elemen mana saja (bentuk, garis, teks, atau gambar) untuk membuka panel gaya dan mengatur warna isi, garis tepi, jenis bentuk, font, perataan, atau gambar di dalam bentuk.
3. Untuk mengedit teks di layar sentuh maupun desktop, ketuk sekali elemen teks lalu klik tombol **Edit Teks**, atau klik dua kali langsung pada elemennya.
4. Tahan `Shift` sambil klik (atau tarik kotak seleksi di ruang kosong) untuk memilih banyak bentuk sekaligus lalu rapikan menggunakan bilah Align.
5. Aktifkan **Tempel Grid** agar posisi sejajar rapi, atau klik **Reset Tata Letak** untuk mengembalikan susunan otomatis.

#### 3. Tema, Bahasa, Berbagi, dan Ekspor

* **Diagram:** Ubah arah alur (`TB` atas ke bawah atau `LR` kiri ke kanan), gaya jalur garis, pilih 12 tema preset, atau racik palet warna kustom.
* **Templat:** Buka Galeri Templat untuk memilih lebih dari 16 contoh diagram siap edit.
* **Pengaturan (Ikon Gerigi):** Ganti mode terang/gelap, pilih 12 bahasa antarmuka, atur halaman sampul awal, atau aktif/nonaktifkan kursor khusus desktop.
* **Bagikan:** Salin tautan diagram terkompresi yang bisa langsung dibuka orang lain tanpa akun.
* **Ekspor:** Unduh hasil sebagai PNG, JPG, WebP, SVG, PDF, atau simpan cadangan proyek `.json`.

### Pintasan Keyboard

| Pintasan | Fungsi |
| :--- | :--- |
| `Ctrl+Z` / `Cmd+Z` | Urungkan (Undo) |
| `Ctrl+Y` / `Cmd+Shift+Z` | Ulangi (Redo) |
| `Ctrl+D` / `Cmd+D` | Duplikat elemen terpilih |
| `Delete` / `Backspace` | Hapus elemen terpilih |
| `Escape` | Tutup menu popup atau batal memilih |

### Menjalankan Secara Lokal

```bash
git clone https://github.com/gueawan/flowink.git
cd flowink
npm install
npm run dev
```

### Teknologi yang Dipakai

* React, TypeScript, Vite, Tailwind CSS
* SVG & HTML5 Canvas (render dan ekspor gambar lokal)
* `lz-string` (kompresi tautan berbagi lokal)
* `jspdf` (ekspor PDF lokal)

### Lisensi & Aturan Penggunaan

Proyek ini dirilis di bawah **Lisensi MIT**.

**Yang boleh dilakukan:**

* Menggunakan kode ini secara gratis untuk kebutuhan pribadi, tugas kuliah, portofolio, maupun proyek komersial.
* Memodifikasi kode, menambah fitur baru, dan menyesuaikan tampilan sesuai kebutuhan.
* Membagikan ulang atau membuat *fork* repositori ini.

**Yang tidak boleh dilakukan:**

* Menghapus pemberitahuan hak cipta dan teks lisensi asli dari kode sumber.
* Mengklaim kode asli FlowInk sebagai karya sendiri tanpa menyertakan atribusi pembuatnya.
* Menuntut pembuat kode atas masalah atau kerugian yang timbul dari penggunaan aplikasi ini (perangkat lunak disediakan apa adanya tanpa garansi).

---

## English

FlowInk is a browser-based flowchart and mind map editor that runs 100% on the client side. Write flows in plain text, paste AI-generated syntax or JSON, or edit visually on the canvas with zero login, zero backend servers, and zero API keys.

**Live Demo:** `[Replace with your Vercel URL]`

<!-- Remove this comment after adding screenshot.png to the repository root -->
<!-- ![FlowInk Preview](./screenshot.png) -->

### What's New in v2.0.0

* **Dedicated File Menu & New Canvas Confirmation:** Consolidated file actions into a dedicated File menu with a confirmation modal before clearing the canvas.
* **Freeline & Element Freeze:** Draw freehand lines (Freeline) directly on the canvas and freeze elements to prevent accidental moves or edits.
* **Mobile Navigation Overhaul:** Redesigned mobile navigation with an interactive bottom sheet for smoother touch workflows.
* **Localization & SVG Export Updates:** Updated multi-language UI strings and improved SVG export output.

### Key Features

* **Two-Way Text & Canvas Sync:** Changes in the text editor update the canvas immediately, and manual edits on the canvas sync back cleanly in both Flowchart and Mind Map modes.
* **Beginner-Friendly Smart Parser:** Accepts plain text without brackets, FlowInk bracket syntax, standard Mermaid syntax, and strict JSON generated by external AI tools.
* **Full Canvas Mode:** Free drag and resize, multi-select, Align & Distribute bar, quick duplicate, swimlane group boxes, Undo/Redo history, and a navigable Mini-Map.
* **Categorized Shape Library & Media:** Collapsible shape categories (General, Basic, Flowchart, Arrows, ERD, UML, Advanced), a free-floating text tool with font and badge styling, plus local image upload/paste inside and outside shapes.
* **Visual Customization:** 16+ starter templates, 12 curated diagram themes, custom color palette builder, smooth Light/Dark mode transition, custom desktop cursor, and 12 UI languages.
* **Serverless Share Links:** Share diagrams via compressed URL hashes (`#flow=...`) powered by `lz-string` without storing data on any server.
* **Local Multi-Format Export:** Export directly to PNG (1x to 3x scale with optional transparent background), JPG, WebP, vector SVG, PDF, and `.json` project backups.

### How to Use

#### 1. Create a Diagram from Text (Split Mode)

Type your flow in the left editor panel and watch the diagram render in real time on the right canvas.

**Quick Plain Text:**
FlowInk infers shapes automatically from natural cues (labels ending in `?` become decision diamonds, `Start`/`End` become stadiums, and `Database`/`DB` become cylinders):

```text
Start -> Enter Data -> Valid? -> Save to Database -> End
```

**Explicit Bracket & Arrow Syntax:**

```text
([Start]) -> [/Enter Email/]
[/Enter Email/] -> {Valid?}
{Valid?} -- Yes --> [(Database)]
{Valid?} -- No -.-> [Show Error]
[(Database)] ==> ([Done])
```

**Quick Syntax Reference:**

* Shapes: `[Process]`, `([Start/End])`, `{Decision}`, `[/Input/Output/]`, `[(Database)]`, `[[Subroutine]]`, `{{Preparation}}`, `((Connector))`.
* Connectors: `->` (solid), `-.->` (dashed), `==>` (thick), `<->` (bidirectional), `---` (plain line), `-- Label -->` (labeled arrow).
* **AI Workflow:** Click **Copy AI Prompt** in the editor header, paste it into ChatGPT, Gemini, or Claude with your topic, then import the result using **Paste JSON** or directly in the editor.
* **Mind Map Mode:** Switch to the **Mind Map** tab in the top bar and write simple indented lists using spaces or tabs.

#### 2. Edit Visually in Canvas Mode

Click **Canvas Mode** in the top toolbar to collapse the text editor and work on a full-width canvas.

1. Pick a tool from the left dock: Select/Move, Pan (Hand), Add Shape (categorized library), Connect Line, Add Group (Swimlane), Free Text (`T`), or Add Image.
2. Click any shape, line, text block, or image to open its style inspector for fill color, stroke, shape type, font, alignment, or in-shape images.
3. On touchscreens or desktop, tap any text element and press **Edit Text** (or double-click directly) to edit inline.
4. Hold `Shift` while clicking (or drag a marquee box on empty space) to select multiple nodes and tidy them up with the Align Bar.
5. Toggle **Snap Grid** for crisp alignment, or click **Reset Layout** to return nodes to the automatic layout.

#### 3. Themes, Languages, Sharing, and Export

* **Diagram:** Switch layout direction (`TB` or `LR`), connector routing style, choose from 12 preset themes, or create and save custom color palettes.
* **Templates:** Open the categorized Template Gallery with 16+ ready-to-edit diagrams.
* **Settings (Gear Icon):** Toggle Light/Dark mode, switch across 12 UI languages, control the startup cover screen, or toggle the custom desktop cursor.
* **Share:** Copy a compressed shareable URL that anyone can open without signing in.
* **Export:** Download your diagram locally as PNG, JPG, WebP, SVG, PDF, or a `.json` project file.

### Keyboard Shortcuts

| Shortcut | Action |
| :--- | :--- |
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Ctrl+Y` / `Cmd+Shift+Z` | Redo |
| `Ctrl+D` / `Cmd+D` | Duplicate selected elements |
| `Delete` / `Backspace` | Delete selected elements |
| `Escape` | Close popovers or deselect |

### Run Locally

```bash
git clone https://github.com/gueawan/flowink.git
cd flowink
npm install
npm run dev
```

### Tech Stack

* React, TypeScript, Vite, Tailwind CSS
* SVG & HTML5 Canvas (rendering and raster export)
* `lz-string` (client-side URL share compression)
* `jspdf` (client-side PDF generation)

### License & Usage Rules

This project is released under the **MIT License**.

**What you can do:**

* Use this code for free in personal, academic, portfolio, or commercial projects.
* Modify the code, build new features, and customize the interface.
* Redistribute the project or fork this repository.

**What you cannot do:**

* Remove the original copyright notice and license text from the codebase.
* Claim the original FlowInk source code as your own work without attribution.
* Hold the author liable for any issues or damages resulting from using this software (provided as-is without warranty).

---

Made by Awan.

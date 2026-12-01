# WiraXP (Wira One) — Educational Desktop Environment

> **Crack The EGG Edition — Horizon 2026 Website Development Competition**  
> _"Every shell holds a secret. Every clue leads to the truth."_

**WiraXP** adalah platform pembelajaran digital interaktif berbasis web yang dikemas dalam bentuk **simulasi sistem operasi desktop retro (Windows XP Luna Classic)** langsung di dalam browser. Proyek ini dibangun untuk menjawab **Sub-tema 2: Membangun Platform Pembelajaran Digital Interaktif melalui Visualisasi dan Simulasi**.

Dikembangkan secara kolaboratif oleh **Wildan Izhar Al Haqq (Wldnz)** dan **Radit (Pefiye)**, WiraXP mengubah materi ilmu komputer dan rekayasa perangkat lunak yang abstrak menjadi pengalaman _arcade_ yang visual, interaktif, dan menyenangkan.

---

## 1. Latar Belakang Pembuatan (Project Background)

Perkembangan pesat di bidang teknologi informasi sering kali menciptakan hambatan masuk (_barrier to entry_) yang tinggi bagi pemula, pelajar SMA, maupun mahasiswa tingkat awal. Mempelajari fondasi ilmu komputer—seperti gerbang logika biner, pencarian pola _Regular Expressions_ (RegEx), kecepatan mengetik sintaks kode, alur kerja _version control_, hingga konsep pemrosesan dataset kecerdasan buatan—sering kali terasa kaku, teoretis, dan membosankan jika hanya bergantung pada buku teks atau antarmuka _command-line_ standar.

**WiraXP** hadir untuk menjembatani kesenjangan tersebut melalui pendekatan **Immersive Gamification & Visual Simulation**. Kami memilih antarmuka simulasi sistem operasi retro (Windows XP) karena:

1. **Lingkungan Belajar Terisolasi & Fokus**: Memberikan ruang kerja (_workspace_) yang terstruktur di mana pengguna bisa bereksperimen tanpa takut merusak sistem asli.
2. **Nostalgia & Daya Tarik Visual**: Estetika _Luna Blue_ klasik yang ikonik dipadukan dengan interaktivitas modern membuat proses belajar terasa seperti bermain _game_ nostalgia, bukan sedang mengerjakan tugas kuliah yang kaku.
3. **Trial-and-Error yang Aman**: Kesalahan saat merangkai sirkuit logika atau menulis pola RegEx tidak menghasilkan _error_ sistem yang menakutkan, melainkan memberikan umpan balik visual secara instan (_real-time feedback_).

---

## 2. Tujuan & Dampak Website (Objectives & Impact)

Proyek ini dirancang dengan tujuan strategis yang selaras dengan rubrik penilaian dan dampak edukasi nyata:

- **Visualisasi Konsep Abstrak**: Mengubah teori ilmu komputer murni menjadi alat peraga visual yang dapat dimanipulasi secara langsung (seperti menyambungkan kabel sinyal biner `0`/`1` pada papan sirkuit virtual atau melihat sorotan teks secara _real-time_ saat mengetik pola RegEx).
- **Platform Edukasi Tanpa Friksi (_Zero-Friction Learning_)**: Berjalan 100% di sisi klien (_client-side_) pada peramban modern. Pengguna tidak perlu menginstal IDE, kompiler, atau menyiapkan _environment_ lokal untuk langsung mempraktikkan materi.
- **Simulasi Lingkungan Kerja Multitasking**: Melalui _Window Manager_ yang memungkinkan pengguna membuka, memindah, dan meminimalkan beberapa jendela aplikasi sekaligus, WiraXP melatih kebiasaan _multitasking_ pengembang perangkat lunak (misalnya membuka _Notepad.exe_ sambil memecahkan teka-teki di _RegexDetective.exe_ dan mendengarkan musik di _WiraTunes.exe_).
- **Aksesibilitas Lintas Perangkat**: Meskipun mengusung konsep _Desktop OS_, setiap aplikasi di dalamnya dirancang responsif agar tetap nyaman dimainkan baik di layar desktop maupun perangkat _mobile_ (_portrait_).

---

## 3. Ekosistem Fitur & Aplikasi (Features & The Arcade)

WiraXP memisahkan antara **Core OS Shell** (sistem operasi inti) dan **Educational Arcade** (aplikasi pembelajaran di dalamnya).

### A. Core Desktop Shell & OS Simulation

- **Lock Screen & Welcome Experience**: Layar masuk klasik bergaya Windows XP (_"To begin, click your user account"_) lengkap dengan dukungan input _call-sign_ arcade tanpa memerlukan registrasi akun yang rumit.
- **Advanced Window Manager**: Mendukung interaksi _drag-and-drop_ pada _titlebar_, klik ganda untuk _maximize/restore_, tombol _minimize/close_, manajemen _z-index_ dinamis, auto-_cascade_ posisi jendela baru, serta _viewport clamping_ agar jendela tidak keluar dari area layar.
- **Dynamic Taskbar & Start Menu**: Dilengkapi tombol **Start** hijau ikonik, _Start Menu_ dua kolom klasik, jam digital _real-time_, notifikasi _toast_, serta paginasi otomatis pada tab _taskbar_ saat banyak jendela terbuka bersamaan.
- **State Persistence (`wiraSave`)**: Mesin penyimpanan lokal berbasis `localStorage` dengan mekanisme _debounced autosave_ (250ms) untuk menyimpan posisi ikon desktop, ukuran ikon, progres level, dan statistik permainan pengguna secara otomatis.

### B. The Educational Arcade (5+ Aplikasi Pembelajaran)

1. **`ConveyorAI.exe` — Simulasi Pemrosesan Dataset Machine Learning** _(by Pefiye)_
   - **Konsep**: _3-Lane Conveyor Belt Game_ untuk melatih model AI tanpa bergantung pada _pretrained LLM API_.
   - **Gameplay**: Pemain harus memilah token data bersih (_clean tokens_) dan membuang data beracun/bias (_malware/spam_) pada 3 lajur ban berjalan berkecepatan tinggi, lalu menguji model tersebut melawan _AI Boss_ dalam 3 skenario misi: _Spam Detector_, _Cyber Guard_, dan _Medical AI_.

2. **`CodeTyper.exe` — Pelatihan Sintaks & Kecepatan Mengetik** _(by Pefiye)_
   - **Konsep**: _Speed-typing_ khusus pemrogram (terinspirasi dari MonkeyType) untuk melatih _muscle memory_ sintaks kode nyata.
   - **Gameplay**: Mendukung berbagai bahasa pemrograman (JavaScript, Python, C++, SQL, HTML/CSS) dengan metrik **WPM (Words Per Minute)** dan akurasi _real-time_, mode _Sprint_ (30s/60s), serta mode _Survival_.

3. **`RoadmapQuest.exe` — Peta Karier & Skill-Tree Interaktif** _(by Wldnz)_
   - **Konsep**: Mengatasi masalah _information overload_ pada peta belajar statis (seperti _roadmap.sh_) dengan mengubahnya menjadi peta stasiun RPG interaktif.
   - **Gameplay**: Setiap _node_ pembelajaran (Internet/HTTP, Git Flow, CSS Flexbox, hingga Deployment) dikemas menjadi _micro-puzzle_ visual berdurasi 15–30 detik (seperti _drag-and-drop_ urutan perintah `git add` $\rightarrow$ `git commit` $\rightarrow$ `git push`).

4. **`LogicLab.exe` — Simulator Gerbang Logika & Sirkuit Biner** _(by Wldnz)_
   - **Konsep**: Papan sirkuit virtual (_breadboard_) ala Logisim untuk mempelajari arsitektur komputer dasar secara visual.
   - **Gameplay**: Pengguna menghubungkan sakelar biner (`0`/`1`) ke gerbang logika (`AND`, `OR`, `NOT`, `XOR`, `NAND`, `NOR`, `XNOR`) menggunakan kabel SVG interaktif (menyala hijau neon saat berarus `1`, abu-abu saat `0`) untuk membuka brankas rahasia (_Puzzle Mode_) atau bereksperimen bebas (_Sandbox Mode_).

5. **`RegexDetective.exe` — Investigasi Forensik Pattern Matching** _(by Wldnz)_
   - **Konsep**: Mengubah materi _Regular Expression_ yang sering ditakuti pemula menjadi permainan detektif siber yang selaras dengan tema _"Crack The EGG"_.
   - **Gameplay**: Pemain menganalisis berkas log server untuk menemukan kode telur rahasia, email tersangka, hingga alamat IP hacker. Setiap karakter RegEx yang diketik langsung menyorot (_live highlight_) teks yang cocok secara instan, dilengkapi _Cheat-Sheet_ balok yang bisa diklik oleh pemula.

6. **`WiraTunes.exe`, `Scoreboard.exe`, & Utilitas Pendukung**
   - **`WiraTunes.exe`**: Pemutar audio latar (_lofi/ambience_) bergaya retro menggunakan _YouTube Iframe Player API_ resmi sebagai teman belajar.
   - **`Scoreboard.exe`**: Papan peringkat _arcade_ global untuk membandingkan skor antar pemain di setiap game.
   - **`Notepad.exe`**: Editor teks multi-jendela dengan fitur _Word Wrap_, stempel waktu (`F5`), dan ekspor dokumen `.txt`.

---

## 4. Tech Stack & Arsitektur Perangkat Lunak

WiraXP dibangun menggunakan tumpukan teknologi modern yang ringan, cepat, dan terstruktur:

| Lapisan                | Teknologi                                                  | Keterangan                                                                                                                                                                               |
| :--------------------- | :--------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Framework Utama**    | **SvelteKit** (`^3.2.0`) + **Svelte 5** (`^5.57.3`)        | Menggunakan **Runes Mode** secara ketat (`$state`, `$derived`, `$effect`, `$props`, `{#snippet}`). SSR dinonaktifkan (`ssr = false`) pada rute utama untuk simulasi _client-side_ murni. |
| **Bahasa**             | **TypeScript** (`^6.0.3`)                                  | Konfigurasi `strict: true` di seluruh lapisan aplikasi dan _game engine_.                                                                                                                |
| **Styling**            | **Tailwind CSS v4** (`@tailwindcss/vite`)                  | Dipadukan dengan kelas utilitas kustom tema _Windows XP Luna_ di `src/app.css`.                                                                                                          |
| **Database & Backend** | **Supabase** (PostgreSQL) & **Express.js / Server Routes** | Menyimpan dan memvalidasi skor _leaderboard_ secara aman di sisi server.                                                                                                                 |
| **Testing & Kualitas** | **Vitest** (`^5.1.0`) & **Playwright** (`^1.65.1`)         | _Unit test_ untuk _pure logic engine_ (tanpa DOM) dan _End-to-End (E2E) test_ untuk interaksi UI desktop.                                                                                |
| **Ikon & Audio**       | **Bootstrap Icons** (lokal SVG) & **Web Audio API**        | ~2.000+ SVG lokal dirender via CSS `mask-image`; efek suara retro dibangkitkan secara prosedural.                                                                                        |
| **Deployment**         | **Vercel**                                                 | Hosting produksi otomatis dengan performa tinggi.                                                                                                                                        |

---

## 5. Cara Penggunaan & Instalasi Lokal (Installation & Usage)

### Prasyarat Sistem

- **Node.js** versi `20.0` atau lebih baru
- **npm** / **pnpm** / **yarn**
- Browser modern (Chrome, Edge, Firefox)

### Langkah Menjalankan di Lokal

1. **Kloning Repositori**

   ```bash
   git clone https://github.com/Pefiye/WiraXP.git
   cd WiraXP
   ```

2. **Instal Dependensi**

   ```bash
   npm install
   ```

3. **Jalankan Server Pengembangan (Development)**

   ```bash
   npm run dev
   ```

   Buka browser dan akses `http://localhost:5173`.

4. **Pengujian & Validasi Kode**

   ```bash
   npm run check        # Sinkronisasi SvelteKit & pengecekan tipe TypeScript
   npm run test:unit    # Menjalankan Vitest unit test pada logic engine
   npm run test:e2e     # Menjalankan Playwright E2E test pada browser
   ```

5. **Build Produksi**
   ```bash
   npm run build
   npm run preview
   ```

---

## 6. Author & Kontribusi Tim

Proyek **WiraXP** dirancang dan dikembangkan secara kolaboratif oleh:

- **Wildan Izhar Al Haqq (`Wldnz`)**  
  _Peran_: Perancangan UI/UX (_Figma_), implementasi **Windows XP Luna Design System** (`app.css` & ikonografi SVG), arsitektur dan pengembangan **LogicLab.exe** (simulator sirkuit & papan sirkuit interaktif), **RegexDetective.exe**, **RoadmapQuest.exe**, **WiraTunes.exe**, **Notepad.exe**, efek audio retro (Web Audio API), serta infrastruktur **Scoreboard / Leaderboard**.  
  🔗 [GitHub](https://github.com/wldnz) | 🌐 [Website](https://wldnz.xyz)


- **Radit (`Pefiye`)**  
  _Peran_: **Lead Desktop & Core Architecture**  
  - **Desktop Shell & Window Manager**: Merancang alur penuh mulai dari *Lock Screen*, *Desktop*, *Start Menu*, hingga manajemen jendela (*drag*, *resize*, *minimize*, *maximize*, animasi UI, dan *viewport responsiveness*).
  - **Core Framework & Sistem**: Membangun arsitektur dasar registrasi aplikasi (`registry.ts`), sistem penyimpanan lokal (`wiraSave`), manajemen audio (`SoundStore`), serta pengujian E2E (Playwright).
  - **Aplikasi & Utilitas**: Mengembangkan **ConveyorAI.exe**, **CodeTyper.exe**, jendela **Welcome / System Info**, dan **Settings**.  
  🔗 [GitHub](https://github.com/pefiye) | 🌐 [Website](https://pefiye.net)

---

## 7. Transparansi Penggunaan AI & Kepatuhan Ketentuan Lomba

Sesuai dengan ketentuan resmi kompetisi **Crack The EGG — Horizon 2026**, tim kami menyatakan komitmen penuh atas orisinalitas dan etika pengembangan sebagai berikut:

1. **Larangan Pre-trained AI API sebagai Fitur Utama**:  
   **WiraXP TIDAK mengintegrasikan _pre-trained LLM API_ (seperti Gemini API, OpenAI API, dll.) sebagai fitur utama aplikasi.** Seluruh mekanik permainan—mulai dari evaluasi dataset di _ConveyorAI_, pengecekan pola di _RegexDetective_, simulasi gerbang logika di _LogicLab_, hingga penilaian _CodeTyper_—berjalan menggunakan algoritma dan _engine_ TypeScript buatan tim sendiri.
2. **Pemanfaatan AI Tools Secara Bertanggung Jawab**:  
   Dalam proses pengembangan, tim memanfaatkan alat bantu AI (_Figma AI_ untuk eksplorasi tata letak antarmuka awal, serta asisten AI untuk _brainstorming_ konsep, _scaffolding_ struktur komponen Svelte 5, dan penyusunan dokumentasi). Seluruh kode yang dihasilkan telah ditinjau, dipahami, dimodifikasi, dan diuji sepenuhnya oleh tim pengembang.
3. **Orisinalitas & Kepatuhan Teknis**:
   - Proyek ini dibangun dari awal (_from scratch_) tanpa menggunakan _website builder_ instan.
   - Repositori bersifat **Public** dan dimulai dengan _empty initial commit_ sesuai aturan teknis pengumpulan.
   - Aset media eksternal (_WiraTunes_) disalurkan secara legal melalui _YouTube Iframe Embed API_ resmi tanpa mengunduh atau mendistribusikan ulang berkas berhak cipta.

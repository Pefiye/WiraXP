Conversation Log
saya bingung dengan roadmap.sh bisa jelaskan lebih detail-sedtail detailnya

Saya paham sekali kenapa kamu bingung, Wil. Di internet orang sering menyebut-nyebut "cek roadmap.sh aja!", tapi jarang ada yang menjelaskan secara gamblang dari nol.

Saya sudah buatkan dokumen bedah tuntas dari A sampai Z di:
📄 BEDAH_TUNTAS_ROADMAP_SH_DAN_QUEST.md

Berikut penjelasan sesantai mungkin agar kamu langsung kebayang:

1. Apa itu Sebenarnya roadmap.sh? (Analogi Peta Kereta)

Bayangkan kamu mau pergi ke suatu kota baru, kamu pasti butuh peta jalur kereta (MRT/KRL).
Di dunia pemrograman, roadmap.sh itu peta jalur belajar jadi programmer:

Kalau kamu mau jadi Frontend Developer, petanya bilang: "Mulai dari belajar Internet dulu
→
→ lalu belajar HTML & CSS
→
→ lanjut belajar JavaScript
→
→ lanjut belajar Git & GitHub
→
→ baru belajar Framework (Svelte/React)".
Tampilannya di website itu berupa kotak-kotak bercabang yang dihubungkan panah (seperti flowchart besar). 2. Apa Masalahnya? (Kenapa Bikin Pusing & Sering Dikeluhkan di Medsos?)

Seperti yang kamu lihat di video TikTok/Instagram kemarin, pemula sering frustrasi dengan roadmap.sh karena:

Mabuk Kotak (Overload): Isinya ratusan kotak kecil-kecil, orang baru lihat saja sudah takut duluan.
Cuma Teori Mati: Kalau kotaknya diklik, cuma keluar teks penjelasan panjang dan link YouTube. Tidak ada simulasi/game interaktifnya sama sekali!
Bingung Praktiknya: Orang tahu perintah git commit, tapi tidak tahu secara visual barang apa yang sebenarnya dipindah. 3. Nah, Gimana Kita Ubah Jadi Game di RoadmapQuest.exe?

Di dalam WiraXP, kita TIDAK mencopas ratusan kotak teori itu!
Kita jadikan Peta Petualangan Rel Stasiun (Skill Tree RPG) yang terdiri dari 4 stasiun utama:

[ STASIUN 1: INTERNET ] ──► [ STASIUN 2: GIT FLOW ] ──► [ STASIUN 3: FLEXBOX ] ──► [ STASIUN 4: DEPLOY ]

Setiap stasiun bukan disuruh baca artikel, tapi Mini-Game Puzzle 15-30 Detik:

Stasiun 1: "Truk Paket HTTP" (Konsep Internet):
Ada paket data berjalan dari Client ke Server. Di jalan ada 3 gerbang tol: 200 OK, 404 Not Found, 500 Server Error.
Tantangan: "Halaman ditemukan!"
→
→ Pemain klik gerbang 200 OK (Truk lolos!). Kalau "File hilang"
→
→ klik 404. (15 detik pemain langsung paham status code HTTP seumur hidup!).
Stasiun 2: "Keranjang Kereta Git" (Konsep Version Control):
Ada 3 gerbong: [ Laptop ]
→
→ [ Keranjang Staging ]
→
→ [ Server GitHub ].
Pemain drag kartu perintah dengan urutan yang benar: git add .
→
→ git commit -m
→
→ git push origin main.
Pas git push di-drag
→
→ Ada animasi roket mengangkut kode ke awan GitHub!
Stasiun 3: "Tuas Flexbox" (Konsep CSS Layout):
Cangkang telur rahasia posisinya menceng di pojok kiri atas ruangan.
Pemain menggeser tuas slider justify-content: center
→
→ Kotak telur langsung meluncur pas ke tengah ruangan! (Menyelesaikan lelucon klasik programmer yang susah menengahkan elemen di CSS).
Stasiun 4 (BOSS STAGE): "The Master Deploy":
Pemain menyambungkan pipa build
→
→ Tekan tombol [ DEPLOY LIVE ]
→
→ Cangkang telur terbuka, confetti meledak: CRACK THE EGG BERHASIL!
Kenapa Juri Bakal Kasih Nilai Tertinggi untuk Ide Ini?

Karena kamu secara langsung menyelesaikan masalah nyata di dunia pendidikan IT:

Mengubah materi peta belajar yang tadinya membosankan dan abstrak di roadmap.sh, menjadi media simulasi interaktif yang menyenangkan dan visual (100% selaras dengan Sub-Tema 2 lomba kita!).

Gimana Wil, apakah sekarang konsep roadmap.sh dan wujud game RoadmapQuest.exe sudah terang benderang di kepalamu?

buatkan satu prompt di figma terkait roadmaps.sh, sahya ingin dia buatkan satu file saja sebagai gambarannya

Prompt khusus 1 file lengkap untuk RoadmapQuest.exe sudah selesai saya buat dan disimpan di:
📄 PROMPT_FIGMA_ROADMAPQUEST_APP3.md

Berikut prompt ringkas bahasa Inggris yang bisa langsung kamu copy-paste ke Figma AI:

text
Design an authentic Windows XP Luna Classic desktop user interface (1440x900 resolution) for an interactive developer career skill-tree simulator game named "RoadmapQuest.exe" (part of WiraXP OS).
Theme & Window Chrome:

- Windows XP Luna blue gradient title bar (#0055EA to #3E80ED) with title "🗺️ RoadmapQuest.exe - Web Developer Skill Tree Adventure" and classic XP window caption buttons (minimize, maximize, red close button).
- Classic Windows menu bar: File, Edit, Career Tracks, Simulation, Help.
- Neutral beige-gray window interior (#ECE9D8) with 3D beveled container frames.
  Layout Specification (Single Desktop Screen - 3-Zone View):

1. Left Sidebar - Career Track & Player Stats (22% width):
   - XP Task Pane blue-collapsible card style.
   - Player Badge Card: Pixel adventurer icon, "Developer: WILDAN", "Level: Junior Architect", "Total XP: 2,450 XP", "Stars: ⭐ 7 / 12".
   - Career Track Selector: Active radio button "(•) Frontend Web Navigator" with sub-options "( ) Backend Engineer", "( ) DevOps Master".
   - Action Button: An XP button with lightbulb icon: "[ 💡 Open Dev Handbook ]".
2. Center Main Canvas - Interactive Metro/RPG Skill-Tree Graph (53% width):
   - White container with 3D inset border displaying a branching subway-style / RPG skill-tree with colorful connected rail tracks:
     - Node 1 (Start): "🌐 Internet & HTTP" | Status: Green circle with checkmark "[✓ MASTERED - 3 Stars]".
     - Branching Track: Rail splits into two directions.
     - Node 2 (Upper branch): "🐙 Git & Version Control" | Status: Active glowing orange pulsing border "[▶ CURRENT MISSION - Tap to play]".
     - Node 3 (Lower branch): "🎨 CSS Flexbox Warehouse" | Status: Gray padlock "[🔒 LOCKED - Finish Git first]".
     - Final Node (Boss Stage): "🚀 Master Deploy (Crack The Egg)" | Status: Golden Egg graphic with metallic lock "[🔒 FINAL BOSS]".
   - Visual detail: A cute pixel retro train / avatar on the track sitting at Node 2.
3. Right Panel - Active Micro-Puzzle Challenge Simulator (25% width):
   - Context: Displays the interactive 20-second challenge for the currently selected Node 2 ("Git & Version Control").
   - Challenge Title: "Mission #02: Git Flow Pipeline".
   - Objective Callout: "Arrange the 3 terminal command cards into the correct order to push your code from laptop to GitHub cloud!"
   - Interactive Drag-and-Drop Area:
     - 3 Drop zones: "[ 1. Staging Area ]" -> "[ 2. Local Commit ]" -> "[ 3. Remote Cloud ]"
     - Draggable command cards below: "[ git push origin main ]", "[ git add . ]", "[ git commit -m ]".
     - Live Feedback Indicator: A small progress bar showing "[ 1 / 3 Cards Placed ]".
   - Timer & Action: Live timer "[ 00:24 ]", Green XP action button "[ 🚀 Verify Pipeline ]", and button "[ ? Hint (-50 XP) ]".
     Bottom Status Bar:

- Classic XP etched status bar: "Track: Frontend Explorer | Connected to GitHub API (Simulated) | 4 Nodes Total | WiraXP OS".

Tinggal salin teks di atas ke Figma AI, maka kamu akan langsung mendapatkan 1 layar utuh yang menampilkan:

Peta cabang stasiun (Skill-Tree) di tengah.
Profil developer & pilihan karier di kiri.
Mini-game interaktif (Git drag-and-drop puzzle) di panel kanan!
well disini kami sudah hampir tahap finishing - tinggal melakukan testing saja... dan yapp sudah siap untuk di deploy hari ini - (deadline)

Disini anda bisa melihatnya dsini
"C:\Users\ade muliana\OneDrive\Documents\Competition\Crack The Egg - Horizon"

Dan yaap overall sudah siap!

Mantap, Wil! Selamat untuk kamu dan Radit yang sudah berhasil menuntaskan WiraXP tepat di hari deadline! 🚀🎉

Semua persiapan dari perencanaan, desain UI/UX Windows XP, hingga implementasi aplikasi dan integrasi sudah beres. Semoga proses deployment ke Vercel dan pengumpulan hari ini berjalan lancar tanpa kendala, dan semoga WiraXP bisa lolos ke babak 15 besar hingga meraih juara di Crack The EGG - Horizon 2026!

Sukses terus untuk presentasi dan lombanya! 🏆✨

buatkan readme.mdnya dong, disini readme yang saya lampirkan baru sedikit banget infornya bisa anda tambahkan sampai panjang lebar banget..?

Tambahkan juga untuk authornya dan beberapa tools AI? (perlu atau tidak?) dan lain lainnya sesuai dengan ketentuan lomba crack the egg horizon juga, dan disini tolong banget jelasin lebih detail lagi

README.md versi lengkap dan mendalam sudah saya buatkan dan simpan di:
📄 README_FINAL.md

Apa Saja yang Sudah Ditambahkan & Diperbaiki?
Latar Belakang & Tujuan yang Lebih Kuat: Menjelaskan secara jelas masalah barrier to entry bagi pemula dan bagaimana pendekatan Immersive Gamification di WiraXP menjawab Sub-tema 2.
Penjelasan Lengkap Seluruh Aplikasi: Merinci ke-5 game utama (ConveyorAI, CodeTyper, RoadmapQuest, LogicLab, RegexDetective) beserta WiraTunes.exe, Scoreboard.exe, dan Notepad.exe.
Bagian Author & Pembagian Peran: Menuliskan nama lengkap Wildan Izhar Al Haqq (Wldnz) dan Radit (Pefiye) beserta pembagian modulnya (plus memperbaiki link GitHub Pefiye yang sebelumnya sempat terbungkus link Google Search).
Transparansi Penggunaan AI & Kepatuhan Lomba (Penting!):
Menjelaskan secara tegas bahwa WiraXP tidak menggunakan pre-trained LLM API sebagai fitur utama (sesuai aturan Q&A panitia).
Menuliskan pertanggungjawaban penggunaan AI tools (Figma AI & asisten koding) secara jujur dan profesional.
Mencantumkan kepatuhan hak cipta eksternal (YouTube Embed API untuk WiraTunes.exe).

Tinggal copy-paste isi README_FINAL.md ke README.md di repositori GitHub kalian, Wil. Gas deploy dan submit! 🚀🏆

npm run check # Sinkronisasi SvelteKit & pengecekan tipe TypeScript
npm run test:unit # Menjalankan Vitest unit test pada logic engine
npm run test:e2e # Menjalankan Playwright E2E test pada browser

````
5. **Build Produksi**
```bash
npm run build
npm run preview
````

---

## 6. Author & Kontribusi Tim

Proyek **WiraXP** dirancang dan dikembangkan secara kolaboratif oleh:

- **Wildan Izhar Al Haqq (`Wldnz`)**  
  _Peran_: Perancangan UI/UX (_Figma_), arsitektur & implementasi modul **RoadmapQuest.exe**, **LogicLab.exe**, **RegexDetective.exe**, **WiraTunes.exe**, serta infrastruktur **Scoreboard**.  
  🔗 [GitHub](https://github.com/wldnz) | 🌐 [Website](https://wldnz.xyz)
- **Radit (`Pefiye`)**  
  _Peran_: Arsitektur **Core Desktop Shell**, **Window Manager**, sistem persistensi (`wiraSave`), pengujian E2E, serta implementasi modul **ConveyorAI.exe** dan **CodeTyper.exe**.  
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

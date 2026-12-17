# Website Pengaduan dan Helpdesk Kampus

## Identitas Mahasiswa
- **Nama**: [Fadjeri Maulana]
- **NIM**: [241091700291]
- **Nomor Absensi**: [14]
- **Kelas**: [05SISE003]
- **Tema**: Website Pengaduan dan Helpdesk Kampus

## Deskripsi Website
Website Pengaduan dan Helpdesk Kampus adalah aplikasi web responsif yang memungkinkan mahasiswa menyampaikan kendala seputar fasilitas kelas, jaringan WiFi, akademik/KRS, serta administrasi/keuangan secara terstruktur dan mudah dipantau.

## Fitur Utama
- Halaman utama dan navigasi yang jelas serta responsif (desktop & smartphone).
- Kategori masalah interaktif (klik kartu kategori untuk mengisi formulir otomatis).
- Formulir pengaduan dengan validasi input dan notifikasi keberhasilan/kesalahan.
- Pengelolaan data: menambah laporan baru, mencari/filter laporan, dan menghapus laporan.
- Penerapan jQuery untuk manipulasi DOM, event handling, dan efek animasi (`fadeIn`, `slideUp`, `slideDown`, `animate`).
- Penerapan AJAX (`$.ajax`) untuk memuat data awal dari file `data-laporan.json`.

## Teknologi yang Digunakan
- HTML5
- CSS3 (Flexbox, Grid, Media Query)
- JavaScript (DOM & Event Handling)
- jQuery 3.7.1
- AJAX & JSON

## Struktur Folder
helpdesk-kampus/
├── index.html         (Halaman User Pengadu)
├── admin.html         (Halaman Admin)
├── style.css          (Gaya tampilan bersama)
├── script.js          (Logika halaman User Pengadu)
├── admin.js           (Logika halaman Admin)
├── data-laporan.json  (Sumber data awal AJAX)
└── README.md

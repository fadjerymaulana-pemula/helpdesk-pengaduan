$(document).ready(function () {
  const STORAGE_KEY = "helpdesk_kampus_laporan_v1";
  let daftarLaporan = [];

  // Data cadangan jika AJAX ke file lokal gagal (misalnya dibuka tanpa server)
  const dataCadangan = [
    {
      id: "TKT-101",
      nama: "Budi Santoso",
      nim: "2310114001",
      kategori: "Fasilitas & Kelas",
      judul: "AC Ruang Lab 302 Tidak Dingin",
      deskripsi: "Suhu ruangan sangat panas saat jam praktikum siang, mohon segera diperbaiki.",
      tanggal: "17 Des 2026",
      status: "Diproses"
    },
    {
      id: "TKT-102",
      nama: "Siti Aminah",
      nim: "2310114045",
      kategori: "Jaringan & WiFi",
      judul: "WiFi Kampus Lantai 2 Sering Putus",
      deskripsi: "Koneksi SSID Kampus-Mhs terputus setiap 5 menit sejak pagi hari.",
      tanggal: "16 Des 2026",
      status: "Menunggu"
    }
  ];

  // Menentukan kelas CSS warna badge berdasarkan status laporan
  function getKelasStatus(status) {
    if (status === "Diproses") return "status-diproses";
    if (status === "Selesai") return "status-selesai";
    return "status-menunggu";
  }

  // Membaca data dari localStorage secara aman
  function bacaStorage() {
    try {
      const mentah = localStorage.getItem(STORAGE_KEY);
      if (!mentah) return null;
      const parsed = JSON.parse(mentah);
      return Array.isArray(parsed) ? parsed : null;
    } catch (err) {
      console.error("Gagal membaca localStorage:", err);
      return null;
    }
  }

  // Menyimpan daftar laporan ke localStorage agar tersinkron dengan admin.html
  function simpanStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarLaporan));
      return true;
    } catch (err) {
      console.error("Gagal menyimpan ke localStorage:", err);
      tampilkanNotifikasi("Peringatan: Data gagal disimpan ke penyimpanan lokal browser.", "error");
      return false;
    }
  }

  // 1. PENERAPAN AJAX: Mengambil data dari data-laporan.json
  function muatDataAjax(paksaResetJson = false) {
    if (!paksaResetJson) {
      const tersimpan = bacaStorage();
      if (tersimpan && tersimpan.length > 0) {
        daftarLaporan = tersimpan;
        renderLaporan(daftarLaporan);
        return;
      }
    }

    $.ajax({
      url: "data-laporan.json",
      method: "GET",
      dataType: "json",
      success: function (data) {
        daftarLaporan = Array.isArray(data) ? data : [...dataCadangan];
        simpanStorage();
        $("#cariLaporan").val("");
        renderLaporan(daftarLaporan);
        tampilkanNotifikasi("Data laporan berhasil dimuat dari JSON (AJAX).", "success");
      },
      error: function () {
        daftarLaporan = [...dataCadangan];
        simpanStorage();
        $("#cariLaporan").val("");
        renderLaporan(daftarLaporan);
        tampilkanNotifikasi("Memuat data cadangan lokal.", "error");
      }
    });
  }

  // Muat data awal saat halaman siap
  muatDataAjax(false);

  // Tombol muat ulang data JSON via AJAX
  $("#btnMuatAjax").on("click", function () {
    muatDataAjax(true);
  });

  // 2. RENDER DAFTAR LAPORAN KE DOM
  function renderLaporan(data) {
    const container = $("#listContainer");
    container.empty();
    $("#totalLaporan").text(data.length);

    if (!Array.isArray(data) || data.length === 0) {
      container.html('<div class="empty-state">Tidak ada laporan yang ditemukan.</div>');
      return;
    }

    data.forEach(function (item) {
      const kelasBadge = getKelasStatus(item.status);
      const kartu = $(`
        <div class="item-laporan" data-id="${escapeHtml(item.id)}" style="display: none;">
          <div class="item-header">
            <h3 class="item-title">${escapeHtml(item.judul)}</h3>
            <div>
              <span class="badge badge-kategori">${escapeHtml(item.kategori)}</span>
              <span class="badge badge-status ${kelasBadge}">${escapeHtml(item.status)}</span>
            </div>
          </div>
          <div class="item-meta">
            ID: <strong>${escapeHtml(item.id)}</strong> |
            Pelapor: ${escapeHtml(item.nama)} (${escapeHtml(item.nim)}) |
            Tanggal: ${escapeHtml(item.tanggal)}
          </div>
          <p class="item-desc">${escapeHtml(item.deskripsi)}</p>
        </div>
      `);

      container.append(kartu);
      kartu.fadeIn(250);
    });
  }

  // 3. MEMUNCULKAN BAGIAN BUAT LAPORAN & SCROLL HALUS
  function bukaFormPengaduan(kategoriOtomatis = null) {
    if (kategoriOtomatis) {
      $("#pilihKategori").val(kategoriOtomatis);
    }

    const seksiForm = $("#form-pengaduan");
    if (seksiForm.length === 0) return;

    if (seksiForm.is(":hidden")) {
      seksiForm.stop(true, true).slideDown(350, function () {
        $("html, body").stop(true).animate({
          scrollTop: seksiForm.offset().top - 70
        }, 450);
      });
    } else {
      $("html, body").stop(true).animate({
        scrollTop: seksiForm.offset().top - 70
      }, 450);
    }
  }

  // Klik menu "Buat Laporan" atau tombol ajukan pengaduan -> tampilkan form
  $('a[href="#form-pengaduan"]').on("click", function (e) {
    e.preventDefault();
    bukaFormPengaduan();
  });

  // Klik kartu kategori -> buka form, isi kategori otomatis, lalu scroll
  $(".card-kategori").on("click", function () {
    const kategoriDipilih = $(this).data("kategori");
    bukaFormPengaduan(kategoriDipilih);
  });

  // 4. VALIDASI & SUBMIT FORMULIR PENGADUAN BARU
  $("#pengaduanForm").on("submit", function (e) {
    e.preventDefault();
    $(".error-text").text("");
    let valid = true;

    const nama = $("#nama").val().trim();
    const nim = $("#nim").val().trim();
    const kategori = $("#pilihKategori").val();
    const judul = $("#judul").val().trim();
    const deskripsi = $("#deskripsi").val().trim();

    if (nama === "") {
      $("#err-nama").text("Nama lengkap wajib diisi.");
      valid = false;
    }
    if (nim === "" || !/^\d+$/.test(nim)) {
      $("#err-nim").text("NIM / NIP wajib diisi dengan angka.");
      valid = false;
    }
    if (kategori === "") {
      $("#err-kategori").text("Silakan pilih kategori masalah.");
      valid = false;
    }
    if (judul.length < 5) {
      $("#err-judul").text("Judul laporan minimal 5 karakter.");
      valid = false;
    }
    if (deskripsi.length < 10) {
      $("#err-deskripsi").text("Detail permasalahan minimal 10 karakter.");
      valid = false;
    }

    if (!valid) {
      tampilkanNotifikasi("Gagal mengirim! Mohon periksa kembali isian formulir.", "error");
      return;
    }

    const laporanBaru = {
      id: "TKT-" + Math.floor(200 + Math.random() * 800),
      nama: nama,
      nim: nim,
      kategori: kategori,
      judul: judul,
      deskripsi: deskripsi,
      tanggal: new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }),
      status: "Menunggu"
    };

    daftarLaporan.unshift(laporanBaru);
    simpanStorage();
    $("#cariLaporan").val("");
    renderLaporan(daftarLaporan);

    this.reset();
    tampilkanNotifikasi("Pengaduan berhasil dikirim dengan ID " + laporanBaru.id + "!", "success");

    $("html, body").stop(true).animate({
      scrollTop: $("#daftar-laporan").offset().top - 70
    }, 500);
  });

  // 5. PENCARIAN / FILTER LIVE PADA DAFTAR LAPORAN
  $("#cariLaporan").on("keyup", function () {
    const kataKunci = $(this).val().toLowerCase().trim();
    if (kataKunci === "") {
      renderLaporan(daftarLaporan);
      return;
    }

    const hasilFilter = daftarLaporan.filter(function (item) {
      return (
        item.id.toLowerCase().includes(kataKunci) ||
        item.judul.toLowerCase().includes(kataKunci) ||
        item.nama.toLowerCase().includes(kataKunci) ||
        item.kategori.toLowerCase().includes(kataKunci) ||
        item.status.toLowerCase().includes(kataKunci)
      );
    });

    renderLaporan(hasilFilter);
  });

  // 6. NOTIFIKASI DENGAN EFEK jQuery
  function tampilkanNotifikasi(pesan, tipe) {
    const alertBox = $("#notifikasi");
    alertBox
      .removeClass("alert-success alert-error")
      .addClass(tipe === "success" ? "alert-success" : "alert-error")
      .text(pesan)
      .stop(true, true)
      .slideDown(250);

    setTimeout(function () {
      alertBox.slideUp(300);
    }, 4000);
  }

  // Escape karakter HTML untuk keamanan tampilan
  function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (m) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
      }[m];
    });
  }
});

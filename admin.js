$(document).ready(function () {
  const STORAGE_KEY = "helpdesk_kampus_laporan_v1";
  const KODE_ADMIN_BENAR = "admin123";
  const SESI_ADMIN_KEY = "helpdesk_admin_logged_in";

  let daftarLaporan = [];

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

  function getKelasStatus(status) {
    if (status === "Diproses") return "status-diproses";
    if (status === "Selesai") return "status-selesai";
    return "status-menunggu";
  }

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

  function simpanStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(daftarLaporan));
      return true;
    } catch (err) {
      console.error("Gagal menyimpan localStorage:", err);
      return false;
    }
  }

  function muatDataAdmin(paksaResetJson = false) {
    if (!paksaResetJson) {
      const tersimpan = bacaStorage();
      if (tersimpan) {
        daftarLaporan = tersimpan;
        terapkanFilter();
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
        $("#filterStatus").val("Semua");
        $("#cariLaporan").val("");
        terapkanFilter();
        tampilkanNotifikasi("Data berhasil dimuat dari data-laporan.json (AJAX).", "success");
      },
      error: function () {
        daftarLaporan = [...dataCadangan];
        simpanStorage();
        $("#filterStatus").val("Semua");
        $("#cariLaporan").val("");
        terapkanFilter();
      }
    });
  }

  function bukaPanelAdmin() {
    $("#loginAdminBox").hide();
    $("#panelAdmin").show();
    $("#menuKeluar").show();
    muatDataAdmin(false);
  }

  function tutupPanelAdmin() {
    sessionStorage.removeItem(SESI_ADMIN_KEY);
    $("#panelAdmin").hide();
    $("#menuKeluar").hide();
    $("#loginAdminBox").show();
    $("#kodeAdmin").val("");
  }

  if (sessionStorage.getItem(SESI_ADMIN_KEY) === "true") {
    bukaPanelAdmin();
  } else {
    tutupPanelAdmin();
  }

  $("#formLoginAdmin").on("submit", function (e) {
    e.preventDefault();
    const inputKode = $("#kodeAdmin").val().trim();
    const alertLogin = $("#notifikasiLogin");

    if (inputKode === KODE_ADMIN_BENAR) {
      sessionStorage.setItem(SESI_ADMIN_KEY, "true");
      alertLogin.hide();
      bukaPanelAdmin();
    } else {
      alertLogin
        .removeClass("alert-success")
        .addClass("alert-error")
        .text("Kode admin salah. Gunakan: admin123")
        .stop(true, true)
        .slideDown(200);
    }
  });

  $("#btnLogoutAdmin").on("click", function (e) {
    e.preventDefault();
    tutupPanelAdmin();
  });

  $(window).on("focus storage", function () {
    if (sessionStorage.getItem(SESI_ADMIN_KEY) === "true") {
      const tersimpan = bacaStorage();
      if (tersimpan) {
        daftarLaporan = tersimpan;
        terapkanFilter();
      }
    }
  });

  $("#btnMuatAjax").on("click", function () {
    muatDataAdmin(true);
  });

  function terapkanFilter() {
    const statusDipilih = $("#filterStatus").val() || "Semua";
    const kataKunci = ($("#cariLaporan").val() || "").toLowerCase().trim();

    const hasil = daftarLaporan.filter(function (item) {
      const cocokStatus = statusDipilih === "Semua" || item.status === statusDipilih;
      const cocokTeks =
        kataKunci === "" ||
        String(item.id || "").toLowerCase().includes(kataKunci) ||
        String(item.judul || "").toLowerCase().includes(kataKunci) ||
        String(item.nama || "").toLowerCase().includes(kataKunci) ||
        String(item.kategori || "").toLowerCase().includes(kataKunci);
      return cocokStatus && cocokTeks;
    });

    renderLaporan(hasil);
  }

  function renderLaporan(data) {
    const container = $("#listContainer");
    container.empty();
    $("#totalLaporan").text(data.length);

    if (!Array.isArray(data) || data.length === 0) {
      container.html('<div class="empty-state">Tidak ada laporan yang sesuai dengan filter.</div>');
      return;
    }

    data.forEach(function (item) {
      const kelasBadge = getKelasStatus(item.status);
      const kartu = $(`
        <div class="item-laporan" data-id="${escapeHtml(item.id)}">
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
          <div class="item-actions">
            <label class="ubah-status-group">
              <span>Status:</span>
              <select class="select-status" data-id="${escapeHtml(item.id)}">
                <option value="Menunggu" ${item.status === "Menunggu" ? "selected" : ""}>Menunggu</option>
                <option value="Diproses" ${item.status === "Diproses" ? "selected" : ""}>Diproses</option>
                <option value="Selesai" ${item.status === "Selesai" ? "selected" : ""}>Selesai</option>
              </select>
            </label>
            <button type="button" class="btn btn-danger btn-hapus" data-id="${escapeHtml(item.id)}">Hapus Laporan</button>
          </div>
        </div>
      `);

      container.append(kartu);
    });
  }

  $("#listContainer").on("change", ".select-status", function () {
    const idUbah = $(this).data("id");
    const statusBaru = $(this).val();
    const kartu = $(this).closest(".item-laporan");
    const badge = kartu.find(".badge-status");

    daftarLaporan = daftarLaporan.map(function (item) {
      if (item.id === idUbah) {
        return { ...item, status: statusBaru };
      }
      return item;
    });

    simpanStorage();

    badge
      .removeClass("status-menunggu status-diproses status-selesai")
      .addClass(getKelasStatus(statusBaru))
      .text(statusBaru);

    tampilkanNotifikasi("Status laporan " + idUbah + ' diubah menjadi "' + statusBaru + '".', "success");
  });

  $("#listContainer").on("click", ".btn-hapus", function () {
    const idHapus = $(this).data("id");
    const kartu = $(this).closest(".item-laporan");

    if (confirm("Yakin ingin menghapus laporan " + idHapus + "?")) {
      kartu.slideUp(250, function () {
        daftarLaporan = daftarLaporan.filter(function (item) {
          return item.id !== idHapus;
        });
        simpanStorage();
        terapkanFilter();
        tampilkanNotifikasi("Laporan " + idHapus + " telah dihapus.", "success");
      });
    }
  });

  $("#filterStatus").on("change", terapkanFilter);
  $("#cariLaporan").on("keyup", terapkanFilter);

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

  function escapeHtml(text) {
    return String(text ?? "").replace(/[&<>"']/g, function (m) {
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

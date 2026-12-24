# UML Masterpiece Barber Garut

Pemodelan Sistem Website Barbershop Multi-Cabang dengan UML 2.5.1 menggunakan draw.io.

## Studi kasus
Website untuk barbershop dengan 2 cabang (rencana cabang ke-3): booking online, pencatatan walk-in dan transaksi, komisi karyawan, pengelolaan data, laporan, dan chatbot. Sumber kebutuhan: Analisis Kebutuhan Website Barbershop (F01-F15, BR1-BR5), ringkasan wawancara dengan pemilik.

## Status
| Artefak | Status |
|---|---|
| Use case diagram (4 aktor, 21 use case, 2 collaboration, 26 hubungan) | Draf v01, belum direview |
| Katalog dan keterlacakan use case | Draf v01 |
| Skenario use case (UC01-UC21) | Draf v01, belum direview |
| Activity diagram | Belum dibuat |
| Sequence diagram | Belum dibuat (ada draf awal di analisis kebutuhan) |
| Class diagram | Belum dibuat (ada draf awal di analisis kebutuhan) |

## Struktur folder
```
uml/
├── README.md
├── skenario/
│   └── barbershop_skenario_usecase_v01.drawio
├── usecase/
│   ├── barbershop_usecase_v01.drawio
│   ├── barbershop_usecase_v01.png
│   └── barbershop_katalog_usecase_v01.md
├── activity/    (menyusul)
├── sequence/    (menyusul)
└── class/       (menyusul)
```

## Aktor
- **Pelanggan**: melihat informasi, booking, chatbot, tanpa akun.
- **Pengguna Internal**: aktor umum untuk Login.
- **Karyawan**: walk-in, status booking, komisi, pengajuan akun.
- **Owner**: persetujuan akun, data master, laporan.

## Cara membuka
Buka berkas `.drawio` di draw.io (desktop atau web). Berkas skenario memuat satu halaman per use case. Setelah diagram diubah, ekspor ulang PNG dengan nama dan versi yang sama.

## Asumsi
- Pelanggan booking tanpa akun.
- Fungsi kasir dijalankan Karyawan.
- Booking online dan walk-in memakai jadwal kursi yang sama.
- Langkah bertanda [U] adalah usulan yang belum dikonfirmasi.

## Pertanyaan terbuka
- Rumus komisi, pembayaran atau uang muka, notifikasi WhatsApp.
- Cara pelanggan mengubah atau membatalkan booking tanpa akun.
- Apakah status "Dikonfirmasi" diperlukan.
- Pelanggan memilih barber, kursi, atau keduanya.
- Akun kasir terpisah dan admin per cabang.

## Riwayat revisi
| Versi | Tanggal | Perubahan |
|---|---|---|
| v01 | 24-12-2026 | Use case diagram, katalog, dan skenario awal |
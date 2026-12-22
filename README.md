# Website Barbershop Multi-Cabang

Website booking dan pengelolaan barbershop untuk 2 cabang (siap ditambah cabang baru), dibuat dengan Next.js dan MongoDB.

> Status: tahap awal. Yang sudah ada: kerangka proyek, halaman sementara, koneksi MongoDB, dan pengecekan koneksi. Fitur di bawah masih rencana.

## Hak Akses

| Peran | Akses | Login |
| --- | --- | --- |
| Superadmin (owner) | Mengelola semua cabang, karyawan, layanan, harga, dan laporan | Ya |
| Admin (karyawan) | Mengelola booking, walk-in, dan melihat komisi | Ya |
| Pelanggan | Melihat informasi dan melakukan booking | Tidak |

## Rencana Fitur

- [ ] Profil cabang, daftar layanan, harga, dan barber
- [ ] Booking online dengan ketersediaan jadwal
- [ ] Pencatatan pelanggan walk-in
- [ ] Login owner dan karyawan
- [ ] Persetujuan akun karyawan
- [ ] Komisi karyawan
- [ ] Laporan per cabang
- [ ] Chatbot

## Teknologi

- Next.js 16 (App Router) dan React 19
- TypeScript
- Tailwind CSS 4
- MongoDB dengan Mongoose
- Zod, bcryptjs, dan jose (disiapkan untuk validasi dan login)
- Lucide React (ikon)

## Cara Menjalankan

### Kebutuhan

- Node.js 20.9 atau lebih baru (disarankan versi LTS)
- Akun MongoDB Atlas

### Langkah

1. Pasang paket:

   ```bash
   npm install
   ```

2. Salin `.env.example` menjadi `.env.local`, lalu isi:

   ```env
   MONGODB_URI="mongodb+srv://USER:PASSWORD@CLUSTER.mongodb.net/barbershop?retryWrites=true&w=majority"
   ```

3. Jalankan server pengembangan:

   ```bash
   npm run dev
   ```

4. Buka [http://localhost:3000](http://localhost:3000).

5. Cek database di [http://localhost:3000/api/health](http://localhost:3000/api/health). Jika berhasil, hasilnya `{"database":"terhubung"}`.

## Perintah

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan mode pengembangan |
| `npm run build` | Membuat build produksi |
| `npm run start` | Menjalankan hasil build |
| `npm run lint` | Memeriksa kualitas kode |

## Struktur Folder

```text
src/
├── app/
│   ├── api/health/route.ts   # Cek koneksi database
│   ├── globals.css           # Gaya global
│   ├── layout.tsx            # Kerangka halaman
│   └── page.tsx              # Halaman utama
└── lib/
    └── db.ts                 # Koneksi MongoDB
```

## Deploy ke Vercel

1. Unggah proyek ke repository GitHub.
2. Impor repository tersebut di Vercel.
3. Tambahkan `MONGODB_URI` di **Settings > Environment Variables**.
4. Di MongoDB Atlas, atur **Network Access** agar Vercel bisa terhubung (umumnya `0.0.0.0/0`, gunakan password yang kuat).
5. Klik **Deploy**.

Untuk usaha komersial, gunakan paket Vercel Pro karena paket Hobby hanya untuk penggunaan non-komersial.

## Keamanan

Jangan pernah mengunggah `.env.local` atau membagikan isi `MONGODB_URI`.
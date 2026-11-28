# Anime REST API

REST API untuk katalog anime, dibangun dengan **Node.js, Express, dan MongoDB (Mongoose)**. Mendukung registrasi dan login dengan **JWT**, otorisasi berbasis role (`user` / `admin`), validasi input, pagination, filter, dan pengamanan dasar (helmet, rate limit, sanitasi NoSQL injection).

Dibuat untuk penugasan Backend OmahTI 2026.

## Dokumentasi

| Dokumen                                                      | Isi                                                              |
| ------------------------------------------------------------ | ---------------------------------------------------------------- |
| [docs/API.md](docs/API.md)                                   | Detail tiap endpoint: contoh request, response, dan format error |
| [docs/TESTING.md](docs/TESTING.md)                           | Skenario pengujian dan hasilnya                                  |
| [docs/thunder-collection.json](docs/thunder-collection.json) | Koleksi request Thunder Client (dapat diimpor)                   |

## Fitur

- CRUD anime (baca: publik, tulis: hanya admin)
- Pagination, filter (`genre`, `status`), dan pencarian judul
- Registrasi dan login, password di-hash dengan **bcrypt**
- Autentikasi **JWT** (Bearer token) dan otorisasi **role-based** (`user`, `admin`)
- Validasi input (Joi untuk data anime, validasi manual untuk auth)
- Global error handler dengan response JSON yang konsisten
- Keamanan: `helmet`, CORS, rate limit, sanitasi NoSQL injection, `select: false` pada password

## Tech Stack

| Kategori  | Teknologi                                         |
| --------- | ------------------------------------------------- |
| Runtime   | Node.js                                           |
| Framework | Express 5                                         |
| Database  | MongoDB (Mongoose 9), dapat memakai MongoDB Atlas |
| Auth      | jsonwebtoken, bcrypt                              |
| Validasi  | Joi                                               |
| Keamanan  | helmet, cors, express-rate-limit                  |

## Struktur Folder

```
src/
  config/        koneksi database (db.js)
  models/        schema Mongoose (anime.js, User.js)
  controllers/   logika tiap endpoint (animeController.js, authController.js)
  routes/        definisi URL dan method (animeRoutes.js, authRoutes.js)
  middleware/    auth (JWT + role), validateAnime, noSqlSanitize, rateLimit, errorHandler
  seed/          seed.js dan anime.json (data awal)
  app.js         konfigurasi Express dan middleware global
  server.js      koneksi database dan menjalankan server
docs/            dokumentasi API, pengujian, dan koleksi request
```

## Cara Menjalankan Lokal

### 1. Prasyarat

- Node.js 18 ke atas
- MongoDB lokal **atau** akun MongoDB Atlas

### 2. Instalasi

```bash
git clone <URL-REPO-INI>
cd <nama-folder>
npm install
```

### 3. Konfigurasi environment

Salin `.env.example` menjadi `.env`, lalu isi:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/anime-api
JWT_SECRET=isi_dengan_string_acak_yang_panjang
JWT_EXPIRES_IN=1d
```

| Variabel         | Keterangan                                                |
| ---------------- | --------------------------------------------------------- |
| `PORT`           | Port server                                               |
| `MONGODB_URI`    | Connection string MongoDB (lokal atau Atlas)              |
| `JWT_SECRET`     | Kunci penandatangan token JWT (rahasia, jangan di-commit) |
| `JWT_EXPIRES_IN` | Masa berlaku token, misal `1d`                            |

### 4. Isi data awal (seed) dan buat akun admin

```bash
ADMIN_EMAIL=admin@contoh.com ADMIN_PASSWORD=GantiPasswordIni123 node src/seed/seed.js
```

Seed menambahkan 15 anime (judul yang sudah ada dilewati) dan membuat satu akun admin bila `ADMIN_EMAIL` dan `ADMIN_PASSWORD` diisi. Aman dijalankan berulang kali.

### 5. Jalankan server

```bash
npm run dev     # mode development (nodemon)
npm start       # mode production
```

Server berjalan di `http://localhost:3000`.

## Deployment

**Status:** database sudah berjalan di cloud (MongoDB Atlas), tetapi aplikasi belum di-deploy
ke hosting publik. Platform hosting gratis yang dicoba (Render) mewajibkan kartu pembayaran untuk
verifikasi, sehingga API dijalankan secara lokal. Aplikasi sudah disiapkan agar siap di-deploy:
konfigurasi lewat environment variable, script `start`, dan terhubung ke MongoDB Atlas.

Langkah deploy ke platform seperti Render atau Railway:

1. Buat cluster MongoDB Atlas, buat database user, dan izinkan akses jaringan (`0.0.0.0/0`).
2. Jalankan seed ke Atlas (isi `MONGODB_URI` dengan connection string Atlas, lalu `npm run seed`).
3. Di platform hosting: Build Command `npm install`, Start Command `npm start`.
4. Isi environment variables `MONGODB_URI`, `JWT_SECRET`, dan `JWT_EXPIRES_IN`.
5. Jalankan skenario di [docs/TESTING.md](docs/TESTING.md) terhadap URL hasil deploy.

## Autentikasi

Endpoint yang dilindungi membutuhkan header:

```
Authorization: Bearer <token>
```

Token didapat dari `POST /api/auth/login`.

| Role          | Hak akses                                         |
| ------------- | ------------------------------------------------- |
| (tanpa token) | Baca data anime                                   |
| `user`        | Baca data anime, lihat profil sendiri             |
| `admin`       | Semua di atas, plus tambah, ubah, dan hapus anime |

Akun baru yang mendaftar selalu memiliki role `user`. Role tidak bisa ditentukan dari body request.

## Daftar Endpoint

Base path: `/api`. Contoh request dan response lengkap ada di [docs/API.md](docs/API.md).

| Method | Endpoint             | Akses  | Deskripsi                                 |
| ------ | -------------------- | ------ | ----------------------------------------- |
| POST   | `/api/auth/register` | Publik | Daftar akun baru                          |
| POST   | `/api/auth/login`    | Publik | Login, mengembalikan token JWT            |
| GET    | `/api/auth/me`       | Login  | Data akun yang sedang login               |
| GET    | `/api/anime`         | Publik | Daftar anime (pagination, filter, search) |
| GET    | `/api/anime/:id`     | Publik | Detail satu anime                         |
| POST   | `/api/anime`         | Admin  | Tambah anime                              |
| PUT    | `/api/anime/:id`     | Admin  | Ubah anime                                |
| DELETE | `/api/anime/:id`     | Admin  | Hapus anime                               |

### Query parameter `GET /api/anime`

| Parameter | Contoh     | Keterangan                                      |
| --------- | ---------- | ----------------------------------------------- |
| `page`    | `1`        | Halaman (default 1)                             |
| `limit`   | `10`       | Jumlah per halaman (default 10, maksimum 50)    |
| `genre`   | `Comedy`   | Filter berdasarkan genre                        |
| `status`  | `finished` | Filter status: `upcoming`, `airing`, `finished` |
| `search`  | `death`    | Cari judul (tidak peka huruf besar/kecil)       |

Contoh: `GET /api/anime?genre=Comedy&status=finished&page=1&limit=5`

## Format Response

Response sukses memuat `"success": true` beserta `data`. Response error memakai bentuk yang sama:

```json
{ "success": false, "message": "Penjelasan error" }
```

Kode status yang dipakai: `200`, `201`, `400`, `401`, `403`, `404`, `409`, `429`, `500`. Penjelasannya ada di [docs/API.md](docs/API.md).

## Keamanan

- **Password** di-hash dengan bcrypt (10 salt rounds) dan tidak pernah dikembalikan di response (`select: false`).
- **JWT** ditandatangani dengan secret dari environment variable dan punya masa berlaku.
- **Role tidak bisa dipalsukan**: registrasi selalu menghasilkan role `user`; role admin dibuat lewat seed atau diubah langsung di database.
- **Rate limit**: 300 request per 15 menit per IP untuk seluruh `/api`, dan 10 percobaan per 15 menit untuk login (mencegah brute force).
- **Sanitasi NoSQL injection**: key yang diawali `$` atau mengandung `.` dibuang dari body request, dan login hanya menerima nilai bertipe string.
- **Validasi input**: Joi untuk data anime (field asing dibuang), pengecekan manual untuk register dan login.
- **Pencarian** memakai regex yang sudah di-escape sehingga input pengguna tidak dapat disalahgunakan.
- **helmet** untuk security header dan **CORS** aktif.
- **Error handler** global tidak membocorkan stack trace ke client.
- Secret disimpan di `.env` (tidak di-commit; lihat `.env.example`).

## Pengujian

Pengujian dilakukan manual dengan Thunder Client. Daftar skenario dan hasilnya ada di [docs/TESTING.md](docs/TESTING.md).

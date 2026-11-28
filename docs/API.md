# Dokumentasi API

Dokumen ini berisi detail request dan response tiap endpoint. Ringkasan endpoint dan cara
instalasi ada di [README](../README.md).

- **Base URL (lokal):** `http://localhost:3000`
- **Format:** semua request body dan response berbentuk JSON (`Content-Type: application/json`).
- **Autentikasi:** endpoint bertanda 🔒 membutuhkan header
  `Authorization: Bearer <token>`.

## Daftar Isi

- [Format Response](#format-response)
- [Auth](#auth)
- [Anime](#anime)
- [Format Error](#format-error)

---

## Format Response

Semua response memiliki field `success` (`true` / `false`).

```json
{ "success": true, "data": {} }
```

```json
{ "success": false, "message": "Penjelasan error" }
```

---

## Auth

### POST `/api/auth/register`

Mendaftarkan akun baru. Role akun baru **selalu `user`**; field `role` yang dikirim di body diabaikan.
Untuk membuat admin, gunakan `npm run seed`.

**Akses:** Publik

**Body**

| Field      | Tipe   | Wajib | Aturan                   |
| ---------- | ------ | ----- | ------------------------ |
| `username` | string | ya    | Minimal 3 karakter, unik |
| `email`    | string | ya    | Format email valid, unik |
| `password` | string | ya    | Minimal 6 karakter       |

```json
{
  "username": "budi",
  "email": "budi@example.com",
  "password": "password123"
}
```

**Response `201 Created`**

```json
{
  "success": true,
  "message": "User registered",
  "data": {
    "id": "6659f1c2a1b2c3d4e5f60718",
    "username": "budi",
    "email": "budi@example.com",
    "role": "user"
  }
}
```

**Kemungkinan error**

| Status | Penyebab                          | `message`                                    |
| ------ | --------------------------------- | -------------------------------------------- |
| 400    | Ada field kosong / bukan string   | `username, email, and password are required` |
| 400    | Format email salah                | `Invalid email format`                       |
| 400    | Password terlalu pendek           | `Password must be at least 6 characters`     |
| 409    | Username atau email sudah dipakai | `Username or email already taken`            |
| 429    | Terlalu banyak request            | `Too many requests, try again later`         |

---

### POST `/api/auth/login`

Login dan mendapatkan token JWT.

**Akses:** Publik (dibatasi 10 percobaan / 15 menit per IP)

**Body**

| Field      | Tipe   | Wajib |
| ---------- | ------ | ----- |
| `email`    | string | ya    |
| `password` | string | ya    |

```json
{
  "email": "budi@example.com",
  "password": "password123"
}
```

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6Ij...",
  "data": {
    "id": "6659f1c2a1b2c3d4e5f60718",
    "username": "budi",
    "email": "budi@example.com",
    "role": "user"
  }
}
```

Token berisi `id`, `username`, dan `role`, serta berlaku selama `JWT_EXPIRES_IN` (default 1 hari).
Kirim token di header `Authorization: Bearer <token>` pada endpoint 🔒.

**Kemungkinan error**

| Status | Penyebab                                      | `message`                                  |
| ------ | --------------------------------------------- | ------------------------------------------ |
| 400    | Email/password kosong atau bukan string       | `email and password are required`          |
| 401    | Email tidak terdaftar **atau** password salah | `Invalid email or password`                |
| 429    | Lebih dari 10 percobaan login / 15 menit      | `Too many login attempts, try again later` |

---

### GET `/api/auth/me` 🔒

Mengembalikan data user yang sedang login (berdasarkan token).

**Akses:** User atau Admin

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "_id": "6659f1c2a1b2c3d4e5f60718",
    "username": "budi",
    "email": "budi@example.com",
    "role": "user",
    "createdAt": "2026-11-26T08:15:30.000Z",
    "updatedAt": "2026-11-26T08:15:30.000Z",
    "__v": 0
  }
}
```

**Kemungkinan error**

| Status | Penyebab                       | `message`                 |
| ------ | ------------------------------ | ------------------------- |
| 401    | Header Authorization tidak ada | `Authentication required` |
| 401    | Token salah / dipalsukan       | `Invalid token`           |
| 401    | Token sudah kedaluwarsa        | `Token expired`           |
| 404    | User pada token sudah dihapus  | `User not found`          |

---

## Anime

### Model data

| Field         | Tipe            | Wajib | Keterangan                                      |
| ------------- | --------------- | ----- | ----------------------------------------------- |
| `title`       | string          | ya    | Unik                                            |
| `synopsis`    | string          | ya    |                                                 |
| `genres`      | array of string | ya    | Minimal 1 item                                  |
| `source`      | array of string | ya    | Minimal 1 item (misal `["Manga"]`)              |
| `episodes`    | integer         | tidak | Minimal 0 (default 0)                           |
| `status`      | string          | tidak | `upcoming` (default), `airing`, atau `finished` |
| `releaseYear` | integer         | tidak | 1900 sampai 2100                                |
| `studio`      | string          | tidak |                                                 |

Response juga memuat `_id`, `createdAt`, `updatedAt`, dan `__v` yang dibuat otomatis.

---

### GET `/api/anime`

Daftar anime dengan pagination, pencarian, dan filter. Data diurutkan dari yang terbaru dibuat.

**Akses:** Publik

**Query**

| Parameter | Default | Keterangan                                                    |
| --------- | ------- | ------------------------------------------------------------- |
| `page`    | `1`     | Nomor halaman                                                 |
| `limit`   | `10`    | Data per halaman, maksimal `50`                               |
| `genre`   | -       | Filter genre persis sama, misal `Action`                      |
| `status`  | -       | `upcoming`, `airing`, atau `finished`                         |
| `search`  | -       | Cari di judul (mengandung teks, tidak peka huruf besar/kecil) |

Contoh: `GET /api/anime?page=1&limit=5&genre=Fantasy&status=finished&search=fri`

**Response `200 OK`**

```json
{
  "success": true,
  "page": 1,
  "limit": 5,
  "total": 1,
  "data": [
    {
      "_id": "665a0a11b2c3d4e5f6071829",
      "title": "Frieren: Beyond Journey's End",
      "synopsis": "Elf penyihir Frieren merenungi makna perjalanan setelah petualangan berakhir.",
      "genres": ["Fantasy", "Adventure"],
      "source": ["Manga"],
      "episodes": 28,
      "status": "finished",
      "releaseYear": 2023,
      "studio": "Madhouse",
      "createdAt": "2026-11-26T09:00:00.000Z",
      "updatedAt": "2026-11-26T09:00:00.000Z",
      "__v": 0
    }
  ]
}
```

`total` adalah jumlah seluruh data yang cocok dengan filter (bukan hanya halaman ini).
Kalau tidak ada yang cocok, `data` berupa array kosong dan `total` bernilai `0`.

---

### GET `/api/anime/:id`

Detail satu anime.

**Akses:** Publik

**Response `200 OK`**

```json
{
  "success": true,
  "data": {
    "_id": "665a0a11b2c3d4e5f6071829",
    "title": "Frieren: Beyond Journey's End",
    "synopsis": "Elf penyihir Frieren merenungi makna perjalanan setelah petualangan berakhir.",
    "genres": ["Fantasy", "Adventure"],
    "source": ["Manga"],
    "episodes": 28,
    "status": "finished",
    "releaseYear": 2023,
    "studio": "Madhouse",
    "createdAt": "2026-11-26T09:00:00.000Z",
    "updatedAt": "2026-11-26T09:00:00.000Z",
    "__v": 0
  }
}
```

**Kemungkinan error**

| Status | Penyebab                           | `message`         |
| ------ | ---------------------------------- | ----------------- |
| 400    | Format `id` bukan ObjectId MongoDB | `Invalid _id`     |
| 404    | Id valid tetapi data tidak ada     | `Anime not found` |

---

### POST `/api/anime` 🔒

Menambah anime baru.

**Akses:** Admin

**Body**

```json
{
  "title": "Frieren: Beyond Journey's End",
  "synopsis": "Elf penyihir Frieren merenungi makna perjalanan setelah petualangan berakhir.",
  "genres": ["Fantasy", "Adventure"],
  "source": ["Manga"],
  "episodes": 28,
  "status": "finished",
  "releaseYear": 2023,
  "studio": "Madhouse"
}
```

**Response `201 Created`**

```json
{
  "success": true,
  "data": {
    "_id": "665a0a11b2c3d4e5f6071829",
    "title": "Frieren: Beyond Journey's End",
    "synopsis": "Elf penyihir Frieren merenungi makna perjalanan setelah petualangan berakhir.",
    "genres": ["Fantasy", "Adventure"],
    "source": ["Manga"],
    "episodes": 28,
    "status": "finished",
    "releaseYear": 2023,
    "studio": "Madhouse",
    "createdAt": "2026-11-26T09:00:00.000Z",
    "updatedAt": "2026-11-26T09:00:00.000Z",
    "__v": 0
  }
}
```

**Kemungkinan error**

| Status | Penyebab                          | `message`                                                     |
| ------ | --------------------------------- | ------------------------------------------------------------- |
| 400    | Body tidak sesuai aturan Joi      | `Validation error` + array `errors`                           |
| 401    | Tidak ada / salah token           | `Authentication required` / `Invalid token` / `Token expired` |
| 403    | Login sebagai `user`, bukan admin | `Require role: admin`                                         |
| 409    | Judul sudah ada                   | `Anime already exists`                                        |

Contoh response `400`:

```json
{
  "success": false,
  "message": "Validation error",
  "errors": ["\"synopsis\" is required", "\"genres\" is required"]
}
```

---

### PUT `/api/anime/:id` 🔒

Mengubah anime. Body harus berisi **semua field wajib** (sama seperti POST); field di luar skema dibuang.

**Akses:** Admin

**Body**: sama seperti `POST /api/anime`.

**Response `200 OK`**: berisi data anime yang sudah diperbarui, dengan format sama seperti `POST`.

**Kemungkinan error**

| Status | Penyebab                             | `message`                                                     |
| ------ | ------------------------------------ | ------------------------------------------------------------- |
| 400    | Body tidak valid / format `id` salah | `Validation error` / `Invalid _id`                            |
| 401    | Tidak ada / salah token              | `Authentication required` / `Invalid token` / `Token expired` |
| 403    | Bukan admin                          | `Require role: admin`                                         |
| 404    | Anime tidak ditemukan                | `Anime not found`                                             |
| 409    | Judul baru bentrok dengan anime lain | `title already exists`                                        |

---

### DELETE `/api/anime/:id` 🔒

Menghapus anime.

**Akses:** Admin

**Response `200 OK`**

```json
{
  "success": true,
  "message": "Anime deleted"
}
```

**Kemungkinan error:** 400 (`Invalid _id`), 401, 403, dan 404 (`Anime not found`), sama seperti `PUT`.

---

## Format Error

Semua error ditangani satu error handler dan selalu berbentuk JSON, tidak pernah HTML stack trace.

| Situasi                                 | Status | `message`                            |
| --------------------------------------- | ------ | ------------------------------------ |
| Route tidak ada                         | 404    | `Route GET /api/xyz not found`       |
| Body bukan JSON yang valid              | 400    | `Invalid JSON body`                  |
| Validasi Joi / Mongoose gagal           | 400    | `Validation error` (+ `errors`)      |
| Id MongoDB tidak valid                  | 400    | `Invalid _id`                        |
| Data duplikat                           | 409    | `<field> already exists`             |
| Terlalu banyak request (seluruh `/api`) | 429    | `Too many requests, try again later` |
| Error tak terduga                       | 500    | `Internal server error`              |

Pada error 500, detail error hanya dicatat di log server dan tidak dikirim ke client.

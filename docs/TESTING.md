# Pengujian

Pengujian dilakukan manual memakai Thunder Client terhadap server lokal (`http://localhost:3000`).
Aplikasi belum di-deploy ke hosting publik, sehingga seluruh skenario di bawah dijalankan di lokal.

Isi kolom **Hasil** dengan status yang benar-benar keluar saat pengujian (misal `201 Lulus`).

## Persiapan

1. Jalankan server (`npm run dev`) dan pastikan database sudah di-seed (`npm run seed`).
2. (Opsional) Impor koleksi request dari [thunder-collection.json](thunder-collection.json):
   Thunder Client, tab Collections, menu titik tiga, Import.
3. Siapkan dua akun:
   - **Admin:** dari seeder (`ADMIN_EMAIL` / `ADMIN_PASSWORD` di `.env`).
   - **User biasa:** daftar lewat `POST /api/auth/register`.
4. Jalankan request **Login**, lalu salin nilai `token` dari response.
   Pada request yang dilindungi, buka tab **Auth**, pilih **Bearer**, dan tempel token tersebut
   (atau simpan di variabel environment `token` dan isi `{{token}}`).

## 1. Autentikasi

| No  | Skenario                        | Request                                                          | Hasil yang diharapkan                                  | Hasil |
| --- | ------------------------------- | ---------------------------------------------------------------- | ------------------------------------------------------ | ----- |
| A1  | Register berhasil               | `POST /api/auth/register` dengan data valid                      | 201, role `user`, tanpa field password                 |       |
| A2  | Register field kosong           | Body tanpa `password`                                            | 400 `username, email, and password are required`       |       |
| A3  | Register email tidak valid      | `email: "bukan-email"`                                           | 400 `Invalid email format`                             |       |
| A4  | Register password pendek        | `password: "123"`                                                | 400 `Password must be at least 6 characters`           |       |
| A5  | Register duplikat               | Daftar dua kali dengan email yang sama                           | 409 `Username or email already taken`                  |       |
| A6  | Mencoba mendaftar sebagai admin | Tambahkan `"role": "admin"` di body register                     | 201, tetapi role di response tetap `user`              |       |
| A7  | Login berhasil                  | `POST /api/auth/login` dengan data benar                         | 200 + `token`                                          |       |
| A8  | Login password salah            | Password diganti                                                 | 401 `Invalid email or password`                        |       |
| A9  | Login email tidak terdaftar     | Email acak                                                       | 401 `Invalid email or password` (pesan sama dengan A8) |       |
| A10 | NoSQL injection di login        | Body `{ "email": { "$ne": null }, "password": { "$ne": null } }` | 400, **bukan** 200                                     |       |
| A11 | `/me` tanpa token               | `GET /api/auth/me` tanpa header                                  | 401 `Authentication required`                          |       |
| A12 | `/me` token palsu               | Header `Bearer abc.def.ghi`                                      | 401 `Invalid token`                                    |       |
| A13 | `/me` token valid               | Header dengan token dari login                                   | 200, data user tanpa password                          |       |

## 2. Anime: baca (publik)

| No  | Skenario                 | Request                                   | Hasil yang diharapkan                                     | Hasil |
| --- | ------------------------ | ----------------------------------------- | --------------------------------------------------------- | ----- |
| R1  | Daftar tanpa login       | `GET /api/anime`                          | 200, ada `page`, `limit`, `total`, `data`                 |       |
| R2  | Pagination               | `GET /api/anime?page=2&limit=3`           | 200, maksimal 3 data, `page` = 2                          |       |
| R3  | Batas limit              | `GET /api/anime?limit=1000`               | 200, `limit` di response = 50                             |       |
| R4  | Pencarian                | `GET /api/anime?search=<sebagian judul>`  | Hanya judul yang cocok                                    |       |
| R5  | Filter genre             | `GET /api/anime?genre=Action`             | Semua data memuat genre `Action`                          |       |
| R6  | Filter status            | `GET /api/anime?status=finished`          | Semua data berstatus `finished`                           |       |
| R7  | Operator di query string | `GET /api/anime?genre[$ne]=Action`        | 200 dan filter berbahaya **tidak dijalankan** (diabaikan) |       |
| R8  | Detail anime             | `GET /api/anime/<id valid>`               | 200, data anime                                           |       |
| R9  | Id tidak valid           | `GET /api/anime/abc`                      | 400 `Invalid _id`                                         |       |
| R10 | Id valid tapi tidak ada  | `GET /api/anime/64b7f0f2f2f2f2f2f2f2f2f2` | 404 `Anime not found`                                     |       |

## 3. Anime: tulis (khusus admin)

| No  | Skenario                  | Request                            | Hasil yang diharapkan                    | Hasil |
| --- | ------------------------- | ---------------------------------- | ---------------------------------------- | ----- |
| W1  | Create tanpa token        | `POST /api/anime`                  | 401                                      |       |
| W2  | Create sebagai user biasa | Token user                         | 403 `Require role: admin`                |       |
| W3  | Create sebagai admin      | Token admin, body valid            | 201                                      |       |
| W4  | Create body tidak lengkap | Tanpa `synopsis`                   | 400 `Validation error` + daftar `errors` |       |
| W5  | Create judul duplikat     | Kirim body W3 sekali lagi          | 409 `Anime already exists`               |       |
| W6  | Field asing dibuang       | Tambah `"isAdmin": true` di body   | 201, field tersebut tidak tersimpan      |       |
| W7  | Update sebagai admin      | `PUT /api/anime/<id>` body lengkap | 200, data berubah                        |       |
| W8  | Update sebagai user biasa | Token user                         | 403                                      |       |
| W9  | Update id tidak ada       | `PUT` ke id valid yang tidak ada   | 404                                      |       |
| W10 | Delete sebagai user biasa | Token user                         | 403                                      |       |
| W11 | Delete sebagai admin      | Token admin                        | 200 `Anime deleted`                      |       |
| W12 | Data benar-benar terhapus | `GET /api/anime/<id yang dihapus>` | 404                                      |       |

## 4. Error handler dan rate limit

| No  | Skenario         | Request                                      | Hasil yang diharapkan                                                        | Hasil |
| --- | ---------------- | -------------------------------------------- | ---------------------------------------------------------------------------- | ----- |
| E1  | Route tidak ada  | `GET /api/tidak-ada`                         | 404 JSON `Route GET /api/tidak-ada not found`                                |       |
| E2  | JSON rusak       | Body `{ "title": ` (tidak lengkap)           | 400 `Invalid JSON body`                                                      |       |
| E3  | Rate limit login | Kirim login salah **11 kali** berturut-turut | Percobaan ke-11 mengembalikan 429 `Too many login attempts, try again later` |       |

## 5. Deployment

Belum ada deployment publik. Aplikasi disiapkan agar siap di-deploy (script `start`, konfigurasi
lewat environment variable, dan MongoDB Atlas); langkahnya ada di [README](../README.md#deployment).

## Screenshot 
### Login
![Login berhasil](/docs/images/login.png)
### Profile
![Profile](/docs/images/profile.png)
### List anime
![List anime](/docs/images/listAnime.png)
### Create anime
![Create anime](/docs/images/createAnime.png)
### Delete anime
![Delete anime](/docs/images/deleteAnime.png)

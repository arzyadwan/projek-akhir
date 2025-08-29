Berikut saya ubahkan dokumentasi kamu ke format **Markdown** agar terbaca rapi di GitHub:

````markdown
# 📘 Dokumentasi Proyek Microservice

Proyek ini adalah implementasi arsitektur **microservice sederhana** untuk sebuah toko online.  
Terdiri dari **empat layanan utama** yang berkomunikasi melalui **REST API**.

---

## 🛠 Daftar Layanan (Services)

| Nama Layanan         | Port | Deskripsi                                                                                        |
| -------------------- | ---- | ------------------------------------------------------------------------------------------------ |
| **User Service**     | 3001 | Mengelola data pengguna, termasuk pendaftaran, login, dan data profil.                           |
| **Category Service** | 3002 | Mengelola data kategori produk.                                                                  |
| **Product Service**  | 3003 | Mengelola data produk dan harganya.                                                              |
| **Order Service**    | 3004 | Mengelola pesanan, berinteraksi dengan User dan Product Services untuk validasi dan detail data. |

---

## 🚀 Cara Menjalankan Aplikasi

1. Pastikan **Node.js** dan **MySQL** sudah terinstal di sistem Anda.
2. Buat empat database kosong di MySQL:
   - `users_db`
   - `categories_db`
   - `products_db`
   - `orders_db`
3. Impor skema database yang telah disediakan ke masing-masing database.
4. Buat file **.env** di setiap folder layanan dengan konfigurasi database berikut:

   ```env
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=
   ```
````

Untuk **user_service**, tambahkan kunci rahasia JWT:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
JWT_SECRET=rahasia_anda_di_sini
```

5. Instal dependensi di setiap folder layanan:

   ```bash
   npm install
   ```

6. Jalankan setiap layanan di terminal terpisah:

   ```bash
   # Terminal 1
   node user_service/app.js

   # Terminal 2
   node category_service/app.js

   # Terminal 3
   node product_service/app.js

   # Terminal 4
   node order_service/app.js
   ```

> Semua layanan harus berjalan dan siap menerima permintaan.

---

## 🗄 Struktur Database

### **users_db**

- **Tabel:** `users`
- **Kolom:**

  - `id` (INT, PK)
  - `username` (VARCHAR, UNIQUE)
  - `email` (VARCHAR, UNIQUE)
  - `password_hash` (VARCHAR)

### **categories_db**

- **Tabel:** `categories`
- **Kolom:**

  - `id` (INT, PK)
  - `name` (VARCHAR)

### **products_db**

- **Tabel:** `products`
- **Kolom:**

  - `id` (INT, PK)
  - `name` (VARCHAR)
  - `price` (DECIMAL)
  - `stock` (INT)
  - `category_id` (INT)

### **orders_db**

- **Tabel:** `orders`
- **Kolom:**

  - `id` (INT, PK)
  - `user_id` (INT)
  - `product_id` (INT)
  - `quantity` (INT)
  - `order_date` (DATETIME, DEFAULT CURRENT_TIMESTAMP)

---

## 🔗 Daftar Endpoint API

Gunakan **Postman**, **Insomnia**, atau **curl** untuk menguji API.

### 1. **User Service** (Port `3001`)

- `POST /register`
- `POST /login`
- `GET /users/:id`
- `POST /users/get-by-ids`
- **Endpoint Admin (Dilindungi):**

  - `GET /users`
  - `POST /users`
  - `PUT /users/:id`
  - `DELETE /users/:id`

### 2. **Category Service** (Port `3002`)

- `POST /categories`
- `GET /categories`
- `GET /categories/:id`
- `POST /categories/get-by-ids`
- `PUT /categories/:id`
- `DELETE /categories/:id`

### 3. **Product Service** (Port `3003`)

- `POST /products`
- `GET /products`
- `GET /products/:id`
- `POST /products/get-by-ids`
- `PUT /products/:id`
- `DELETE /products/:id`

### 4. **Order Service** (Port `3004`)

- `POST /orders`
- `GET /orders`
- `PUT /orders/:id`
- `DELETE /orders/:id`

---

```

Mau saya tambahkan **diagram arsitektur (dalam bentuk mermaid)** juga biar dokumentasi GitHub kamu lebih menarik?
```

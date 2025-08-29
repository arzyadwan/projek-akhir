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

Tentu, berikut adalah dokumentasi lengkap untuk semua API yang telah kita buat. Dokumentasi ini disusun berdasarkan layanan (microservice), mencakup setiap _endpoint_, metode HTTP, parameter yang diperlukan, dan contoh respons.

---

### **1. User Service (Port 3001)** 👤

Layanan ini bertanggung jawab untuk mengelola data pengguna, termasuk registrasi dan login.

#### **`POST /register`**

- **Deskripsi**: Mendaftarkan pengguna baru ke sistem.
- **Metode**: `POST`
- **URL**: `http://localhost:3001/register`
- **Body (Request)**:
  ```json
  {
    "username": "nama_pengguna",
    "email": "email@contoh.com",
    "password": "kata_sandi_rahasia"
  }
  ```
- **Respons Sukses (201 Created)**:
  ```json
  {
    "id": 1,
    "message": "User registered successfully"
  }
  ```
- **Respons Gagal (409 Conflict)**:
  ```json
  {
    "error": "Username or email already exists"
  }
  ```

#### **`POST /login`**

- **Deskripsi**: Mengautentikasi pengguna dan mengembalikan token JWT.
- **Metode**: `POST`
- **URL**: `http://localhost:3001/login`
- **Body (Request)**:
  ```json
  {
    "username": "nama_pengguna",
    "password": "kata_sandi_rahasia"
  }
  ```
- **Respons Sukses (200 OK)**:
  ```json
  {
    "message": "Login successful",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
  ```
- **Respons Gagal (401 Unauthorized)**:
  ```json
  {
    "error": "Invalid username or password"
  }
  ```

#### **`GET /users/:id`**

- **Deskripsi**: Mengambil detail pengguna berdasarkan ID.
- **Metode**: `GET`
- **URL**: `http://localhost:3001/users/1`
- **Respons Sukses (200 OK)**:
  ```json
  {
    "id": 1,
    "username": "nama_pengguna",
    "email": "email@contoh.com"
  }
  ```
- **Respons Gagal (404 Not Found)**:
  ```json
  {
    "error": "User not found"
  }
  ```

---

### **2. Category Service (Port 3002)** 🏷️

Layanan ini mengelola data kategori produk.

#### **`POST /categories`**

- **Deskripsi**: Menambahkan kategori produk baru.
- **Metode**: `POST`
- **URL**: `http://localhost:3002/categories`
- **Body (Request)**:
  ```json
  {
    "name": "Elektronik"
  }
  ```
- **Respons Sukses (201 Created)**:
  ```json
  {
    "id": 1,
    "message": "Category created successfully"
  }
  ```

#### **`GET /categories`**

- **Deskripsi**: Mengambil daftar semua kategori.
- **Metode**: `GET`
- **URL**: `http://localhost:3002/categories`
- **Respons Sukses (200 OK)**:
  ```json
  [
    { "id": 1, "name": "Elektronik" },
    { "id": 2, "name": "Pakaian" }
  ]
  ```

#### **`PUT /categories/:id`**

- **Deskripsi**: Memperbarui nama kategori berdasarkan ID.
- **Metode**: `PUT`
- **URL**: `http://localhost:3002/categories/1`
- **Body (Request)**:
  ```json
  {
    "name": "Elektronik & Gadget"
  }
  ```
- **Respons Sukses (200 OK)**:
  ```json
  {
    "message": "Category updated successfully"
  }
  ```

#### **`DELETE /categories/:id`**

- **Deskripsi**: Menghapus kategori berdasarkan ID.
- **Metode**: `DELETE`
- **URL**: `http://localhost:3002/categories/1`
- **Respons Sukses (200 OK)**:
  ```json
  {
    "message": "Category deleted successfully"
  }
  ```

---

### **3. Product Service (Port 3003)** 📦

Layanan ini mengelola data produk yang dijual.

#### **`POST /products`**

- **Deskripsi**: Menambahkan produk baru.
- **Metode**: `POST`
- **URL**: `http://localhost:3003/products`
- **Body (Request)**:
  ```json
  {
    "name": "Laptop Gaming",
    "price": 15000000,
    "stock": 50,
    "category_id": 1
  }
  ```
- **Respons Sukses (201 Created)**:
  ```json
  {
    "id": 1,
    "message": "Product created successfully"
  }
  ```

#### **`GET /products`**

- **Deskripsi**: Mengambil daftar semua produk.
- **Metode**: `GET`
- **URL**: `http://localhost:3003/products`
- **Respons Sukses (200 OK)**:
  ```json
  [
    {
      "id": 1,
      "name": "Laptop Gaming",
      "price": "15000000.00",
      "stock": 50,
      "category_id": 1
    }
  ]
  ```

#### **`PUT /products/:id`**

- **Deskripsi**: Memperbarui detail produk.
- **Metode**: `PUT`
- **URL**: `http://localhost:3003/products/1`
- **Body (Request)**:
  ```json
  {
    "price": 14500000,
    "stock": 45
  }
  ```
- **Respons Sukses (200 OK)**:
  ```json
  {
    "message": "Product updated successfully"
  }
  ```

#### **`DELETE /products/:id`**

- **Deskripsi**: Menghapus produk.
- **Metode**: `DELETE`
- **URL**: `http://localhost:3003/products/1`
- **Respons Sukses (200 OK)**:
  ```json
  {
    "message": "Product deleted successfully"
  }
  ```

---

### **4. Order Service (Port 3004)** 🛒

Layanan ini mengelola pesanan dan berkomunikasi dengan User dan Product Services.

#### **`POST /orders`**

- **Deskripsi**: Membuat pesanan baru. Layanan ini akan memvalidasi `user_id` dan `product_id` dengan memanggil layanan lain.
- **Metode**: `POST`
- **URL**: `http://localhost:3004/orders`
- **Body (Request)**:
  ```json
  {
    "user_id": 1,
    "product_id": 1,
    "quantity": 1
  }
  ```
- **Respons Sukses (201 Created)**:
  ```json
  {
    "id": 1,
    "message": "Order created successfully"
  }
  ```
- **Respons Gagal (404 Not Found)**:
  ```json
  {
    "error": "One or more referenced resources not found"
  }
  ```

#### **`GET /orders`**

- **Deskripsi**: Mengambil daftar semua pesanan.
- **Metode**: `GET`
- **URL**: `http://localhost:3004/orders`
- **Respons Sukses (200 OK)**:
  ```json
  [
    {
      "id": 1,
      "user_id": 1,
      "product_id": 1,
      "quantity": 1,
      "order_date": "2025-08-29T10:00:00.000Z"
    }
  ]
  ```

#### **`PUT /orders/:id`**

- **Deskripsi**: Memperbarui kuantitas pesanan.
- **Metode**: `PUT`
- **URL**: `http://localhost:3004/orders/1`
- **Body (Request)**:
  ```json
  {
    "quantity": 2
  }
  ```
- **Respons Sukses (200 OK)**:
  ```json
  {
    "message": "Order updated successfully"
  }
  ```

#### **`DELETE /orders/:id`**

- **Deskripsi**: Menghapus pesanan.
- **Metode**: `DELETE`
- **URL**: `http://localhost:3004/orders/1`
- **Respons Sukses (200 OK)**:
  ```json
  {
    "message": "Order deleted successfully"
  }
  ```

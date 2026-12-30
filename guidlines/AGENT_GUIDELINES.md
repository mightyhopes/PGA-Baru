# Project Context & AI Agent Guidelines: PT PGA ERP System

Dokumen ini adalah panduan utama bagi AI Assistant/Agent yang bekerja pada repositori PT Perfect Garment Accessories (PGA).
**WAJIB BACA** sebelum melakukan *coding*, *refactoring*, atau *debugging*.

---

## 1. Konteks Bisnis
PGA adalah produsen **aksesoris garmen** (Drawcord, Elastic Band, Cotton Tape, Herringbone).
- **Products**: Mengacu pada barang jadi (aksesoris) yang dijual (satuan: YDS, pcs, gross).
- **Materials**: Mengacu pada bahan baku seperti benang mentah (Raw White yarn), benang warna, karet, atau pewarna (satuan: kg, gram).
Sistem ini adalah ERP Internal (Back-Office) berbasis Laravel + Inertia.js (React), BUKAN e-commerce B2C.

---

## 2. Arsitektur Database & Relasi (PENTING)
Semua modul transaksi menggunakan pola **Header-Detail (Multi-Item)**.
1. **Purchase Orders**: `PurchaseOrder` -> `PurchaseOrderItem`.
   - **BOM (Bill of Materials)**: Setiap `PurchaseOrderItem` memiliki `PurchaseOrderMaterial` yang merinci bahan baku yang dibutuhkan untuk memproduksi item tersebut.
2. **Dyeing Orders**: `DyeingOrder` -> `DyeingOrderItem`. Pengiriman bahan baku Raw White ke mitra celup.
3. **Material Receipts**: `MaterialReceipt` -> `MaterialReceiptItem`. Penerimaan barang dari supplier.

> **⚠️ Aturan Eager Loading:** Selalu muat relasi secara lengkap hingga ke item. Contoh: `$po->load(['items.product', 'materials.material'])`. Hindari *N+1 query problem*.

---

## 3. Konsep Gudang (Warehouse Management)
1. **`MaterialStock`**: Buku besar. PK-nya adalah kombinasi `(material_id, color)`. BUKAN berdasarkan batch/transaksi.
2. **`StockMovement`**: Log/Buku Tabungan. **DILARANG KERAS** mengubah tabel `MaterialStock` tanpa membuat record di `StockMovement`!
3. **Service Layer**: 
   - Gunakan `StockService::addStock()` dan `StockService::reduceStock()` untuk memanipulasi stok. Jangan lakukan `DB::update` manual pada stok di Controller.

---

## 4. Konsep Purchase Order & Dokumen (POM)
Setiap PO memiliki *state machine* status: `draft` -> `submitted` -> `approved` -> `in_production` -> `completed` (atau `revision` / `rejected`).
- **Dokumen Otomatis**: Saat PO disimpan/diperbarui, `DocumentService::generateDocuments($po)` dipanggil untuk membuat 3 dokumen:
  1. `SC` (Sales Contract)
  2. `SPK` (Surat Perintah Kerja)
  3. `PI` (Proforma Invoice)
- Saat status PO menjadi `approved`, dokumen ini dikunci (`locked`).

---

## 5. UI/UX & Frontend React (Inertia.js)
- **Styling**: Tailwind CSS dengan tema Industrial Premium. Hindari warna default. Gunakan *Slate/Gray* untuk netral, *Indigo/Violet* untuk primer, *Emerald* untuk success, dan *Rose/Amber* untuk error/warning.
- **Ikonografi**: Gunakan **Heroicons SVG**. DILARANG menggunakan emoji (📋, 📝) di dalam elemen UI profesional seperti *tabs*, *buttons*, atau *headers*.
- **State Management**: Pastikan memori React (seperti `useMemo`, `useState`) dikelola dengan benar, terutama pada *dependency arrays*.
- **Flash Messages**: Setelah melakukan mutasi data (POST/PUT/DELETE), pastikan backend mengirim pesan sukses/error (via `->with('success', '...')`) agar muncul di *Toast/Notification* frontend.

---

## 6. Prosedur untuk AI Agent
1. **Jangan Berasumsi**: Jika *error* terkait data, periksa *seeder*. Jika mengubah skema DB, ingat untuk memperbarui Factory/Seeder dan jalankan `php artisan migrate:fresh --seed`.
2. **Tools Command**: Jika memodifikasi UI React, pastikan Anda memantau *terminal* tempat Vite (`npm run dev`) berjalan, dan periksa apakah ada pesan error *syntax*.
3. **Penyebutan Path**: Selalu gunakan path yang absolut atau relatif terhadap root direktori saat melakukan *file read/write*.

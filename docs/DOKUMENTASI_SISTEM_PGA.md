# 📋 DOKUMENTASI SISTEM — PGA SYSTEM (WEB ERP)

**Status Dokumen:** Draf  
**Versi:** 1.1.0  
**Terakhir Diperbarui:** 25 Juni 2026  
**Disusun Oleh:** Tim Pengembang PT. Perfect Garmen Accessories  

---

## 📑 DAFTAR ISI

1. [System Overview](#1-system-overview)
2. [System Architecture & Tech Stack](#2-system-architecture--tech-stack)
3. [User Roles & Permissions](#3-user-roles--permissions)
4. [Database Schema](#4-database-schema)
5. [Business Process Flow](#5-business-process-flow)
6. [API Documentation](#6-api-documentation)
7. [Security & Authentication](#7-security--authentication)
8. [Deployment & Installation Guide](#8-deployment--installation-guide)

---

## 1. SYSTEM OVERVIEW

### 1.1 Deskripsi Sistem

**PGA System (Web ERP)** adalah platform *Enterprise Resource Planning* berbasis web yang dirancang dan dikembangkan secara *custom-built* untuk mengakomodasi ekosistem manufaktur tekstil dan garmen di **PT. Perfect Garmen Accessories (PT PGA)**.

Sistem ini mengintegrasikan seluruh rantai pasok perusahaan, mulai dari:
- Penerimaan pesanan pelanggan (**Purchase Order**)
- Pengelolaan material di gudang (**Warehouse Management**)
- Proses Maklon Celup ke pabrik eksternal (**Dyeing Management**)
- Pelacakan lini mesin produksi (**Production Tracking / MES**)
- Pemrosesan surat jalan pengiriman barang jadi (**Delivery Orders**)
- Auto-generate dokumen cetak: **Sales Contract (SC)**, **Surat Perintah Kerja (SPK)**, **Proforma Invoice (PI)**, **Invoice**, **Label Kardus**

### 1.2 Tujuan Utama & Business Value


| Masalah Bisnis | Solusi dalam PGA System |
| --- | --- |
| **Data Silo** — pencatatan manual terpisah antar divisi | Satu platform terpadu; update Produksi langsung terlihat di Gudang & Admin PO secara *real-time* |
| **Transparansi Maklon Celup** — sulit memantau barang di Pabrik Celup pihak ketiga | Modul antrean *Terima Celup* dengan pelacakan status material yang presisi, termasuk mekanisme retur/reject auto |
| **Kendali Otorisasi** — persetujuan dokumen finansial & logistik yang lemah | *Approval Workflow* terpusat; atasan dapat menyetujui/menolak dari satu dashboard + fitur *Revision Request* |
| **Traceability** — selisih stok sulit dilacak | *Audit Trail* lengkap; setiap mutasi stok terhubung ke dokumen asal melalui `stock_movements` |
| **Dokumen Manual** — pembuatan SC/SPK/PI memakan waktu | Auto-generate dokumen SC, SPK, PI dari satu klik; Invoice otomatis terbit saat Surat Jalan dibuat |
| **Multi-PO Delivery** — pengiriman barang dari beberapa PO sekaligus | Surat Jalan mendukung multi-PO per Buyer, tidak lagi terikat 1 PO saja |


### 1.3 Daftar Modul Utama


| # | Modul | Fungsi Utama |
| --- | --- | --- |
| 1 | **Purchase Order (PO)** | Pembuatan PO, Proforma Invoice (PI), Sales Confirmation (SC), SPK, Approval Workflow, dan Revision Request |
| 2 | **Gudang (Warehouse)** | Penerimaan bahan baku, kalkulasi material (Kg/Yds), riwayat mutasi stok, SPK list untuk gudang |
| 3 | **Maklon Celup (Dyeing)** | Pengiriman material ke Pabrik Celup, penerimaan hasil celup, mekanisme reject & retur otomatis |
| 4 | **Produksi (Production / MES)** | Eksekusi SPK melalui tahapan: Spinning → Rajut/Mesin → (Potong Tip End) → Packing, Material Issue, Booking Override |
| 5 | **Pengiriman (Delivery Orders)** | Konversi barang *packed* menjadi Surat Jalan resmi, Invoice, Label Kardus, Auto-close PO jika pengiriman selesai |
| 6 | **Approval** | Dashboard persetujuan PO & Surat Jalan untuk Atasan/Super Admin |
| 7 | **Master Data** | Kelola data Buyer, Product, Supplier, Material |
| 8 | **User Management** | Kelola akun pengguna, role, dan status aktif/nonaktif |


---

## 2. SYSTEM ARCHITECTURE & TECH STACK

### 2.1 Arsitektur Sistem

PGA System mengadopsi pola **Monolithic Modular** dengan pendekatan **MVC (Model-View-Controller)** yang diintegrasikan dengan **SPA (Single Page Application)** melalui Inertia.js.

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (Browser)                     │
│           React.js 18+ + Inertia.js + Tailwind           │
└───────────────────────────┬─────────────────────────────┘
                            │ HTTP (Inertia Protocol)
                            ▼
┌─────────────────────────────────────────────────────────┐
│                   SERVER (Laravel 13)                    │
│    Routes → Middleware → Controller → Service → Model    │
└───────────────────────────┬─────────────────────────────┘
                            │ Eloquent ORM
                            ▼
┌─────────────────────────────────────────────────────────┐
│                   DATABASE (MySQL/MariaDB)               │
└─────────────────────────────────────────────────────────┘
```

**Keunggulan arsitektur ini:**
- Tidak memerlukan API terpisah (REST/GraphQL) — Inertia.js menjadi *bridge* langsung PHP ↔ React
- Tidak perlu Redux atau state management kompleks
- Performa routing sangat responsif tanpa *full page reload*
- *Time-to-market* cepat dengan *codebase* terpusat yang mudah di-*maintain*

### 2.2 Tech Stack Lengkap

#### A. Frontend (Client-Side)


| Komponen | Teknologi | Versi | Keterangan |
| --- | --- | --- | --- |
| UI Library | React.js | ^18.2.0 | Component-based rendering |
| Bridge Protocol | Inertia.js (React) | ^2.0.0 | Menghubungkan Laravel ↔ React tanpa REST API |
| UI Components | Headless UI | ^2.0.0 | Accessible, unstyled UI primitives |
| CSS Framework | Tailwind CSS | ^3.2.1 | Utility-first; desain *glassmorphism* + *micro-animations* |
| Build Tool | Vite.js | ^8.0.0 | Asset bundler ultra-cepat (pengganti Webpack) |
| PDF Generator | HTML2PDF.js | ^0.14.0 | Render Surat Jalan, Invoice, & PO ke PDF langsung di browser |
| Print | react-to-print | ^3.3.0 | Cetak dokumen langsung ke printer dari browser |
| Charts | Recharts | ^3.8.1 | Grafik interaktif pada Dashboard |


#### B. Backend (Server-Side)


| Komponen | Teknologi | Versi | Keterangan |
| --- | --- | --- | --- |
| Bahasa | PHP | ^8.3 | Strongly typed, modern PHP features |
| Framework | Laravel | ^13.8 | MVC, Auth, Middleware, CSRF/XSS protection |
| ORM | Eloquent | (bawaan Laravel) | DB Transactions untuk keamanan mutasi gudang |
| Authentication | Laravel Breeze | ^2.4 | Scaffolding autentikasi siap pakai |
| API Token | Laravel Sanctum | ^4.0 | Token-based API (tersedia untuk integrasi masa depan) |
| JS Routing | Ziggy | ^2.0 | Named Laravel routes di JavaScript |
| Template Engine | Inertia Server-Side | ^2.0 | Mengirim props ke React tanpa JSON API manual |


#### C. Database


| Komponen | Teknologi | Keterangan |
| --- | --- | --- |
| RDBMS | MySQL / MariaDB | Relational database utama |
| Query Builder | Laravel Eloquent ORM | Mendukung DB Transactions bersarang |
| Migration Tool | Laravel Migrations | Version control untuk skema database (56 migration files) |


#### D. Deployment & Hosting


| Opsi | Stack | Keterangan |
| --- | --- | --- |
| **On-Premise** | Apache/Nginx + Ubuntu | Server lokal di dalam pabrik (Intranet) |
| **Cloud VPS** | Nginx + Ubuntu | Hostinger, DigitalOcean, atau Linode |


#### E. Third-Party & Future Integrations


| Fitur | Status | Teknologi |
| --- | --- | --- |
| Notifikasi Internal (Lonceng) | ✅ Aktif | Laravel Database Notifications |
| WhatsApp Notification | 🔜 Planned | WhatsApp API Gateway |
| Email Notification | 🔜 Planned | SMTP Mailer (Mailgun / SendGrid) |


### 2.3 Struktur Proyek

```
PGA/
├── app/
│   ├── Http/
│   │   ├── Controllers/
│   │   │   ├── Approval/          # ApprovalController
│   │   │   ├── Auth/              # Breeze auth controllers
│   │   │   ├── Delivery/          # DeliveryOrderController
│   │   │   ├── MasterData/        # BuyerController, ProductController
│   │   │   ├── Production/        # ProductionController, ProductionStepController
│   │   │   ├── PurchaseOrder/     # PurchaseOrderController, DyeingOrderController
│   │   │   ├── Warehouse/         # MaterialReceiptController, SupplierController, dll.
│   │   │   ├── DashboardController.php
│   │   │   ├── NotificationController.php
│   │   │   ├── ProfileController.php
│   │   │   └── UserController.php
│   │   ├── Middleware/
│   │   │   ├── HandleInertiaRequests.php  # Shared data Inertia
│   │   │   ├── RoleMiddleware.php         # Role-based access control
│   │   │   ├── SecurityHeaders.php        # HTTP security headers
│   │   │   └── SingleSessionEnforcer.php  # Single session per user
│   │   └── Requests/
│   ├── Models/                    # 23 Eloquent Models
│   ├── Notifications/             # 5 Notification classes
│   ├── Providers/
│   └── Services/                  # 7 Business Logic Services
│       ├── ApprovalService.php
│       ├── DocumentService.php
│       ├── DyeingService.php
│       ├── InvoiceService.php
│       ├── ProductionService.php
│       ├── PurchaseOrderService.php
│       └── StockService.php
├── database/
│   ├── migrations/                # 56 migration files
│   └── seeders/
├── resources/
│   └── js/
│       ├── Components/
│       │   ├── DeliveryOrder/     # SuratJalanDocument, LabelKardusDocument, InvoiceDocument
│       │   ├── Documents/         # SalesConfirmation, SuratPerintahKerja, ProformaInvoice
│       │   ├── DeliveryTracker.jsx
│       │   └── ProductionTracker.jsx
│       └── Pages/
│           ├── Approvals/
│           ├── Auth/
│           ├── Dashboard.jsx
│           ├── DeliveryOrders/
│           ├── MasterData/
│           ├── Production/
│           ├── Profile/
│           ├── PurchaseOrders/
│           ├── Users/
│           └── Warehouse/
├── routes/
│   ├── web.php                    # 207 lines — all web routes
│   └── auth.php                   # Authentication routes (Breeze)
└── docs/
```

---

## 3. USER ROLES & PERMISSIONS

### 3.1 Daftar Role


| Role | Deskripsi |
| --- | --- |
| **Super Admin (`super_admin`)** | Akses penuh ke seluruh sistem, manajemen user, konfigurasi, dan fitur *Force Status* |
| **Atasan (`atasan`)** | Menyetujui/menolak PO, Surat Jalan, Booking Override produksi, dan dokumen yang memerlukan otorisasi |
| **Admin PO (`admin_po`)** | Membuat PO, Proforma Invoice, Sales Confirmation, PO Celup, Request Revision, dan **menyetujui Surat Jalan** |
| **Admin Gudang (`admin_gudang`)** | Mengelola penerimaan bahan baku, pengeluaran material, penerimaan hasil celup, laporan stok, dan **membuat Surat Jalan** |
| **Staff Produksi (`produksi`)** | Mengeksekusi dan memperbarui tahapan produksi di mesin (Spinning → Packing), Issue Material |


### 3.2 Matriks Hak Akses

#### Modul Purchase Order (PO)

| Aksi                           | S.Admin | Atasan | Adm PO | Gudang | Produksi |
|--------------------------------|:-------:|:------:|:------:|:------:|:--------:|
| Lihat Daftar PO                |   ✅    |   ✅   |   ✅   |   ❌   |    ❌    |
| Lihat Detail PO                |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Buat PO Baru                   |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Edit PO                        |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Hapus PO                       |   ✅    |   ❌   |   ❌   |   ❌   |    ❌    |
| Approve / Reject PO            |   ✅    |   ✅   |   ❌   |   ❌   |    ❌    |
| Req Revision (PO Approved)     |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Grant / Reject Revision        |   ✅    |   ✅   |   ❌   |   ❌   |    ❌    |
| Cancel PO                      |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Mark PO Completed              |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Cetak PI / SC / SPK            |   ✅    |   ✅   |   ✅   |   ❌   |    ❌    |
| Autosave Draft PO              |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |

#### Modul Gudang (Warehouse)

| Aksi                           | S.Admin | Atasan | Adm PO | Gudang | Produksi |
|--------------------------------|:-------:|:------:|:------:|:------:|:--------:|
| Lihat Dashboard Gudang         |   ✅    |   ✅   |   ❌   |   ✅   |    ❌    |
| Lihat Stok Material            |   ✅    |   ✅   |   ❌   |   ✅   |    ❌    |
| Lihat Riwayat Mutasi           |   ✅    |   ✅   |   ❌   |   ✅   |    ❌    |
| Lihat SPK List                 |   ✅    |   ✅   |   ❌   |   ✅   |    ❌    |
| Input Bahan Baku               |   ✅    |   ❌   |   ❌   |   ✅   |    ❌    |
| Edit/Hapus Bahan Baku          |   ✅    |   ❌   |   ❌   |   ❌   |    ❌    |
| Terima Hasil Celup             |   ✅    |   ❌   |   ❌   |   ✅   |    ❌    |
| Kelola Master Supplier         |   ✅    |   ✅   |   ❌   |   ✅   |    ❌    |
| Kelola Master Material         |   ✅    |   ✅   |   ❌   |   ✅   |    ❌    |

#### Modul Maklon Celup (Dyeing)

| Aksi                           | S.Admin | Atasan | Adm PO | Gudang | Produksi |
|--------------------------------|:-------:|:------:|:------:|:------:|:--------:|
| Lihat Daftar PO Celup          |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Buat PO Celup                  |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Edit PO Celup                  |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Cancel PO Celup                |   ✅    |   ❌   |   ✅   |   ❌   |    ❌    |
| Input Penerimaan Celup         |   ✅    |   ❌   |   ❌   |   ✅   |    ❌    |

#### Modul Produksi (Production)

| Aksi                           | S.Admin | Atasan | Adm PO | Gudang | Produksi |
|--------------------------------|:-------:|:------:|:------:|:------:|:--------:|
| Lihat Dashboard Produksi       |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Lihat Daftar & Detail SPK      |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Start Produksi (Issue Mat)     |   ✅    |   ❌   |   ❌   |   ❌   |    ✅    |
| Cancel Issue Material          |   ✅    |   ❌   |   ❌   |   ❌   |    ✅    |
| Update Tahapan Mesin           |   ✅    |   ❌   |   ❌   |   ❌   |    ✅    |
| Rollback Step                  |   ✅    |   ❌   |   ❌   |   ❌   |    ✅    |
| Request Booking Override       |   ✅    |   ❌   |   ❌   |   ❌   |    ✅    |
| Approve / Reject Override      |   ✅    |   ✅   |   ✅   |   ❌   |    ❌    |

#### Modul Pengiriman (Delivery Orders)

| Aksi                           | S.Admin | Atasan | Adm PO | Gudang | Produksi |
|--------------------------------|:-------:|:------:|:------:|:------:|:--------:|
| Lihat Daftar Surat Jalan       |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Lihat Detail Surat Jalan       |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Buat Surat Jalan               |   ✅    |   ❌   |   ❌   |   ✅   |    ❌    |
| Edit Surat Jalan               |   ✅    |   ❌   |   ❌   |   ✅   |    ❌    |
| Hapus Surat Jalan              |   ✅    |   ❌   |   ❌   |   ✅   |    ❌    |
| Approve / Reject Surat Jalan   |   ✅    |   ✅   |   ✅   |   ❌   |    ❌    |
| Dispatch (Kirim) Surat Jalan   |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Complete (Selesai) Surat Jalan |   ✅    |   ✅   |   ✅   |   ✅   |    ✅    |
| Cetak SJ / Invoice / Label     |   ✅    |   ✅   |   ✅   |   ✅   |    ❌    |
| Force Status (Bypass)          |   ✅    |   ❌   |   ❌   |   ❌   |    ❌    |

----------------------------------------|:-----------:|:------:|:--------:|:------------:|:--------------:|
| Lihat Daftar PO                        |     ✅      |   ✅   |    ✅    |      ❌      |       ❌       |
| Lihat Detail PO                        |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Buat PO Baru                           |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Edit PO                                |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Hapus PO                               |     ✅      |   ❌   |    ❌    |      ❌      |       ❌       |
| Approve / Reject PO                    |     ✅      |   ✅   |    ❌    |      ❌      |       ❌       |
| Request Revision (PO Approved)         |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Grant / Reject Revision Request        |     ✅      |   ✅   |    ❌    |      ❌      |       ❌       |
| Cancel PO                              |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Mark PO Completed                      |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Cetak PI / SC / SPK                    |     ✅      |   ✅   |    ✅    |      ❌      |       ❌       |
| Autosave Draft PO                      |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |

#### Modul Gudang (Warehouse)

| Aksi                                   | Super Admin | Atasan | Admin PO | Admin Gudang | Staff Produksi |
|----------------------------------------|:-----------:|:------:|:--------:|:------------:|:--------------:|
| Lihat Dashboard Gudang                 |     ✅      |   ✅   |    ❌    |      ✅      |       ❌       |
| Lihat Stok Material                    |     ✅      |   ✅   |    ❌    |      ✅      |       ❌       |
| Lihat Riwayat Mutasi                   |     ✅      |   ✅   |    ❌    |      ✅      |       ❌       |
| Lihat SPK List                         |     ✅      |   ✅   |    ❌    |      ✅      |       ❌       |
| Input Bahan Baku                       |     ✅      |   ❌   |    ❌    |      ✅      |       ❌       |
| Edit/Hapus Bahan Baku                  |     ✅      |   ❌   |    ❌    |      ❌      |       ❌       |
| Terima Hasil Celup                     |     ✅      |   ❌   |    ❌    |      ✅      |       ❌       |
| Kelola Master Supplier                 |     ✅      |   ✅   |    ❌    |      ✅      |       ❌       |
| Kelola Master Material                 |     ✅      |   ✅   |    ❌    |      ✅      |       ❌       |

#### Modul Maklon Celup (Dyeing)

| Aksi                                   | Super Admin | Atasan | Admin PO | Admin Gudang | Staff Produksi |
|----------------------------------------|:-----------:|:------:|:--------:|:------------:|:--------------:|
| Lihat Daftar PO Celup                  |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Buat PO Celup                          |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Edit PO Celup                          |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Cancel PO Celup                        |     ✅      |   ❌   |    ✅    |      ❌      |       ❌       |
| Input Penerimaan Celup                 |     ✅      |   ❌   |    ❌    |      ✅      |       ❌       |

#### Modul Produksi (Production)

| Aksi                                   | Super Admin | Atasan | Admin PO | Admin Gudang | Staff Produksi |
|----------------------------------------|:-----------:|:------:|:--------:|:------------:|:--------------:|
| Lihat Dashboard Produksi               |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Lihat Daftar & Detail SPK             |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Start Produksi (Issue Material)        |     ✅      |   ❌   |    ❌    |      ❌      |       ✅       |
| Cancel Issue Material                  |     ✅      |   ❌   |    ❌    |      ❌      |       ✅       |
| Update Tahapan Mesin                   |     ✅      |   ❌   |    ❌    |      ❌      |       ✅       |
| Rollback Step                          |     ✅      |   ❌   |    ❌    |      ❌      |       ✅       |
| Request Booking Override               |     ✅      |   ❌   |    ❌    |      ❌      |       ✅       |
| Approve / Reject Override              |     ✅      |   ✅   |    ✅    |      ❌      |       ❌       |

#### Modul Pengiriman (Delivery Orders)

| Aksi                                   | Super Admin | Atasan | Admin PO | Admin Gudang | Staff Produksi |
|----------------------------------------|:-----------:|:------:|:--------:|:------------:|:--------------:|
| Lihat Daftar Surat Jalan              |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Lihat Detail Surat Jalan              |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Buat Surat Jalan                       |     ✅      |   ❌   |    ❌    |      ✅      |       ❌       |
| Edit Surat Jalan                       |     ✅      |   ❌   |    ❌    |      ✅      |       ❌       |
| Hapus Surat Jalan                      |     ✅      |   ❌   |    ❌    |      ✅      |       ❌       |
| Approve / Reject Surat Jalan          |     ✅      |   ✅   |    ✅    |      ❌      |       ❌       |
| Dispatch (Kirim) Surat Jalan          |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Complete (Selesai) Surat Jalan        |     ✅      |   ✅   |    ✅    |      ✅      |       ✅       |
| Cetak Surat Jalan / Invoice / Label   |     ✅      |   ✅   |    ✅    |      ✅      |       ❌       |
| Force Status (Bypass)                  |     ✅      |   ❌   |    ❌    |      ❌      |       ❌       |

---

## 4. DATABASE SCHEMA

### 4.1 Penjelasan Umum ERD

Database PGA System menggunakan pendekatan **relational** dengan MySQL/MariaDB. Setiap modul memiliki tabel inti yang saling terhubung melalui *foreign keys*. Transaksi bersarang (*nested DB transactions*) digunakan untuk menjamin konsistensi data mutasi stok. Database saat ini terdiri dari **56 file migration**.

### 4.2 Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ PURCHASE_ORDERS : "creates"
    USERS ||--o{ PURCHASE_ORDERS : "approves"
    USERS ||--o{ PRODUCTION_STEPS : "processed by"
    USERS ||--o{ ACTIVITY_LOGS : "logged by"
    BUYERS ||--o{ PURCHASE_ORDERS : "has many"
    BUYERS ||--o{ DELIVERY_ORDERS : "has many"
    PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_ITEMS : "has many"
    PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_MATERIALS : "has many"
    PURCHASE_ORDERS ||--o{ DOCUMENTS : "has many"
    PURCHASE_ORDERS ||--o{ DYEING_ORDERS : "has many"
    PURCHASE_ORDERS ||--o{ DELIVERY_ORDERS : "has many"
    PURCHASE_ORDER_ITEMS ||--o{ PURCHASE_ORDER_MATERIALS : "has many"
    PURCHASE_ORDER_ITEMS ||--o{ PURCHASE_ORDER_ITEM_SIZES : "has many"
    PURCHASE_ORDER_ITEMS ||--o{ DELIVERY_ORDER_ITEMS : "has many"
    PURCHASE_ORDER_ITEMS ||--|| PRODUCTIONS : "has one"
    PRODUCTS ||--o{ PURCHASE_ORDER_ITEMS : "belongs to"
    MATERIALS ||--o{ PURCHASE_ORDER_MATERIALS : "belongs to"
    MATERIALS ||--o{ DYEING_ORDER_ITEMS : "belongs to"
    MATERIALS ||--o{ MATERIAL_RECEIPTS : "belongs to"
    MATERIALS ||--o{ MATERIAL_STOCKS : "belongs to"
    MATERIALS ||--o{ STOCK_MOVEMENTS : "belongs to"
    MATERIALS ||--o{ PRODUCTION_STEP_MATERIALS : "belongs to"
    SUPPLIERS ||--o{ DYEING_ORDERS : "belongs to"
    SUPPLIERS ||--o{ MATERIAL_RECEIPTS : "belongs to"
    DYEING_ORDERS ||--o{ DYEING_ORDER_ITEMS : "has many"
    DYEING_ORDERS ||--o{ DYEING_RECEIPTS : "has many"
    DYEING_ORDERS ||--o{ DYEING_ORDERS : "parent/child"
    DYEING_ORDER_ITEMS ||--o{ DYEING_RECEIPT_ITEMS : "has many"
    DYEING_RECEIPTS ||--o{ DYEING_RECEIPT_ITEMS : "has many"
    DYEING_RECEIPT_ITEMS ||--o{ DYEING_ORDERS : "triggers reject reprocess"
    DELIVERY_ORDERS ||--o{ DELIVERY_ORDER_ITEMS : "has many"
    PRODUCTIONS ||--o{ PRODUCTION_STEPS : "has many"
    PRODUCTION_STEPS ||--o{ PRODUCTION_STEP_MATERIALS : "has many"
```

### 4.3 Daftar Tabel Utama & Referensi

#### 1. Tabel Induk (Master Data)

**Tabel: `users`** (Pengguna Sistem)


| Kolom               | Tipe         | Keterangan |
| ------------------- | ------------ | --- |
| `id`                | BIGINT (PK)  | Auto-increment primary key |
| `name`              | VARCHAR(100) | Nama lengkap user |
| `email`             | VARCHAR(100) | Email unik untuk login |
| `password`          | VARCHAR(255) | Password ter-*hash* (bcrypt) |
| `role`              | VARCHAR(50)  | `super_admin`, `atasan`, `admin_po`, `admin_gudang`, `produksi` |
| `is_active`         | BOOLEAN      | Status akun aktif/nonaktif |
| `email_verified_at` | TIMESTAMP    | Waktu verifikasi email |


**Tabel: `buyers`** (Klien/Pelanggan)


| Kolom        | Tipe         | Keterangan |
| ------------ | ------------ | --- |
| `id`         | BIGINT (PK)  | — |
| `name`       | VARCHAR(255) | Nama kontak Buyer |
| `company`    | VARCHAR(255) | Nama Perusahaan Klien |
| `phone`      | VARCHAR(50)  | Nomor Telepon |
| `email`      | VARCHAR(255) | Email kontak |
| `address`    | TEXT         | Alamat pengiriman |
| `npwp`       | VARCHAR(50)  | Nomor Pokok Wajib Pajak Klien |
| `is_active`  | BOOLEAN      | Status aktif/nonaktif |
| `deleted_at` | TIMESTAMP    | Soft Delete |


**Tabel: `suppliers`** (Vendor & Pabrik Maklon)


| Kolom        | Tipe         | Keterangan |
| ------------ | ------------ | --- |
| `id`         | BIGINT (PK)  | — |
| `name`       | VARCHAR(255) | Nama Supplier/Pabrik Celup |
| `type`       | VARCHAR(50)  | Klasifikasi tipe supplier |
| `deleted_at` | TIMESTAMP    | Soft Delete |


**Tabel: `products`** (Master Barang Jadi)


| Kolom        | Tipe         | Keterangan |
| ------------ | ------------ | --- |
| `id`         | BIGINT (PK)  | — |
| `name`       | VARCHAR(255) | Nama Produk Jadi |
| `category`   | VARCHAR(100) | Kategori produk |
| `unit`       | VARCHAR(20)  | Satuan default |
| `is_active`  | BOOLEAN      | Status aktif/nonaktif |
| `deleted_at` | TIMESTAMP    | Soft Delete |


**Tabel: `materials`** (Master Bahan Baku Gudang)


| Kolom        | Tipe         | Keterangan |
| ------------ | ------------ | --- |
| `id`         | BIGINT (PK)  | — |
| `name`       | VARCHAR(150) | Nama bahan baku (Benang, dll) |
| `category`   | VARCHAR(100) | Kategori material |
| `unit`       | VARCHAR(20)  | Satuan dasar: `Kg`, `Yds` |
| `is_active`  | BOOLEAN      | Status aktif/nonaktif |
| `deleted_at` | TIMESTAMP    | Soft Delete |


---

#### 2. Tabel Modul Gudang & Mutasi (Warehouse)

**Tabel: `material_receipts`** (Surat Penerimaan Barang Masuk)


| Kolom            | Tipe                    | Keterangan |
| ---------------- | ----------------------- | --- |
| `id`             | BIGINT (PK)             | — |
| `receipt_number` | VARCHAR(100)            | Nomor surat jalan dari supplier |
| `received_type`  | VARCHAR(50)             | Tipe penerimaan: `raw_white` (bahan mentah), `stock_celup` (celup) |
| `supplier_id`    | BIGINT (FK → suppliers) | Supplier pengirim bahan |
| `material_id`    | BIGINT (FK → materials) | Bahan yang diterima |
| `color`          | VARCHAR(100)            | Warna bahan |
| `style`          | VARCHAR(100)            | Style/varian |
| `qty`            | DECIMAL(12,2)           | Kuantitas yang diterima |
| `unit`           | VARCHAR(20)             | Satuan |
| `receipt_date`   | DATE                    | Tanggal barang masuk |
| `note`           | TEXT                    | Catatan penerimaan |
| `created_by`     | BIGINT (FK → users)     | User yang menginput |


**Tabel: `material_stocks`** (Stok Material Per Warna/Style)


| Kolom         | Tipe                    | Keterangan |
| ------------- | ----------------------- | --- |
| `id`          | BIGINT (PK)             | — |
| `material_id` | BIGINT (FK → materials) | Material terkait |
| `color`       | VARCHAR(100)            | Warna material |
| `style`       | VARCHAR(100)            | Style/varian |
| `qty`         | DECIMAL(12,2)           | Stok saat ini |
| `unit`        | VARCHAR(20)             | Satuan |


> **Composite Unique:** `material_id` + `color` + `style`

**Tabel: `stock_movements`** (Buku Besar Mutasi / Audit Trail)


| Kolom            | Tipe                    | Keterangan |
| ---------------- | ----------------------- | --- |
| `id`             | BIGINT (PK)             | — |
| `material_id`    | BIGINT (FK → materials) | Material yang bermutasi |
| `color`          | VARCHAR(100)            | Warna material |
| `style`          | VARCHAR(100)            | Style/varian |
| `movement_type`  | VARCHAR(20)             | `receipt`, `dyeing_out`, `dyeing_in`, `adjustment`, `loss` |
| `qty`            | DECIMAL(12,2)           | Jumlah mutasi |
| `unit`           | VARCHAR(20)             | Satuan |
| `stock_before`   | DECIMAL(12,2)           | Stok sebelum mutasi |
| `stock_after`    | DECIMAL(12,2)           | Stok setelah mutasi |
| `reference_type` | VARCHAR(100)            | Sumber mutasi (Polymorphic: `MaterialReceipt`, `DyeingOrder`, dll) |
| `reference_id`   | BIGINT                  | ID dokumen sumber |
| `description`    | TEXT                    | Keterangan mutasi |
| `created_by`     | BIGINT (FK → users)     | User yang melakukan mutasi |


---

#### 3. Tabel Modul Penjualan (Purchase Orders)

**Tabel: `purchase_orders`** (Data Induk Pesanan Pelanggan)


| Kolom                     | Tipe                 | Keterangan |
| ------------------------- | -------------------- | --- |
| `id`                      | BIGINT (PK)          | — |
| `po_number`               | VARCHAR(50)          | Nomor PO unik dari pelanggan |
| `po_sequence`             | VARCHAR(20)          | Nomor urut internal auto-generate (format: `YYMMXXX`) |
| `buyer_id`                | BIGINT (FK → buyers) | Relasi ke klien (nullable) |
| `order_date`              | DATE                 | Tanggal PO masuk |
| `delivery_date`           | DATE                 | Tenggat waktu pengiriman |
| `status`                  | VARCHAR(50)          | `submitted`, `revision`, `approved`, `completed`, `cancelled` |
| `delivery_status`         | VARCHAR(50)          | `pending`, `partial`, `completed` |
| `total_amount`            | DECIMAL(15,2)        | Total nilai PO |
| `currency`                | VARCHAR(10)          | Mata uang: `IDR` atau `USD` |
| `is_ppn`                  | BOOLEAN              | Penanda kalkulasi Pajak (PPN 11%) |
| `note`                    | TEXT                 | Catatan PO |
| `revision_note`           | TEXT                 | Catatan revisi dari Atasan |
| `revision_request_reason` | TEXT                 | Alasan permintaan revisi dari Admin PO |
| `revision_requested_at`   | TIMESTAMP            | Waktu permintaan revisi |
| `cancellation_reason`     | TEXT                 | Alasan pembatalan PO |
| `created_by`              | BIGINT (FK → users)  | User pembuat |
| `approved_by`             | BIGINT (FK → users)  | User yang approve |
| `submitted_at`            | TIMESTAMP            | Waktu submit |
| `approved_at`             | TIMESTAMP            | Waktu approve |


**Tabel: `purchase_order_items`** (Detail Produk pada PO)


| Kolom               | Tipe          | Keterangan |
| ------------------- | ------------- | --- |
| `id`                | BIGINT (PK)   | — |
| `purchase_order_id` | BIGINT (FK)   | Induk PO |
| `product_id`        | BIGINT (FK)   | Relasi Barang Jadi |
| `description`       | TEXT          | Deskripsi produk |
| `style`             | VARCHAR(100)  | Style detail produk |
| `size`              | VARCHAR(100)  | Ukuran produk |
| `color`             | VARCHAR(100)  | Warna produk |
| `tip_end`           | VARCHAR(100)  | Spesifikasi Tip End |
| `qty`               | DECIMAL(12,2) | Jumlah dipesan (Yds/Pcs) |
| `qty_kg`            | DECIMAL(12,2) | Konversi ke takaran pabrik (Kg) |
| `unit`              | VARCHAR(20)   | Satuan: `Yds`, `Pcs`, `Kg` |
| `price_per_unit`    | DECIMAL(12,2) | Harga per unit |
| `total_price`       | DECIMAL(15,2) | Total harga item |


**Tabel: `purchase_order_item_sizes`** *(BARU)* (Detail Ukuran per Item PO)


| Kolom                    | Tipe          | Keterangan |
| ------------------------ | ------------- | --- |
| `id`                     | BIGINT (PK)   | — |
| `purchase_order_item_id` | BIGINT (FK)   | Item PO terkait |
| `size`                   | VARCHAR(100)  | Ukuran spesifik (misal: `126 cm`, `132 cm`) |
| `qty`                    | DECIMAL(12,2) | Kuantitas per ukuran |


> **Catatan:** Tabel ini digunakan untuk mencatat breakdown qty per ukuran pada satu item PO.  
> Contoh: Drawcord 7mm bisa memiliki ukuran 126 cm = 1.000 pcs, 132 cm = 5.000 pcs, dst.

**Tabel: `purchase_order_materials`** (Spesifikasi Material untuk PO)


| Kolom                    | Tipe          | Keterangan |
| ------------------------ | ------------- | --- |
| `id`                     | BIGINT (PK)   | — |
| `purchase_order_id`      | BIGINT (FK)   | PO terkait |
| `purchase_order_item_id` | BIGINT (FK)   | Item PO terkait |
| `material_id`            | BIGINT (FK)   | Bahan mentah |
| `color`                  | VARCHAR(100)  | Warna material |
| `qty_needed`             | DECIMAL(12,2) | Kuantitas bahan yang dibutuhkan |
| `unit`                   | VARCHAR(20)   | Satuan bahan |


**Tabel: `documents`** (Dokumen SC/SPK/PI)


| Kolom               | Tipe         | Keterangan |
| ------------------- | ------------ | --- |
| `id`                | BIGINT (PK)  | — |
| `purchase_order_id` | BIGINT (FK)  | PO terkait |
| `type`              | VARCHAR(50)  | `sc` (Sales Contract), `spk` (Surat Perintah Kerja), `pi` (Proforma Invoice) |
| `document_number`   | VARCHAR(100) | Nomor dokumen unik |
| `status`            | VARCHAR(50)  | `draft`, `submitted`, `locked` |
| `content`           | JSON         | Isi dokumen (di-generate oleh `DocumentService`) |


---

#### 4. Tabel Modul Maklon Celup (Dyeing)

**Tabel: `dyeing_orders`** (Header Surat Jalan Maklon Celup)


| Kolom                    | Tipe        | Keterangan |
| ------------------------ | ----------- | --- |
| `id`                     | BIGINT (PK) | — |
| `dyeing_number`          | VARCHAR(50) | Nomor PO Celup (Unique). Format: `PFT-YYMMXXX`, retur: `PFT-YYMMXXX-R` |
| `purchase_order_id`      | BIGINT (FK) | Referensi ke PO klien |
| `parent_id`              | BIGINT (FK) | Self-referencing untuk retur (flat 1-level) |
| `supplier_id`            | BIGINT (FK) | Pabrik celup tujuan |
| `reject_receipt_item_id` | BIGINT (FK) | Referensi ke item reject yang memicu retur |
| `status`                 | VARCHAR(50) | `sent`, `completed` |
| `sent_date`              | DATE        | Tanggal kain dikirim |
| `note`                   | TEXT        | Catatan pengiriman |
| `created_by`             | BIGINT (FK) | User pembuat |


**Tabel: `dyeing_order_items`** (Detail Kain Mentah yang Dikirim Celup)


| Kolom             | Tipe          | Keterangan |
| ----------------- | ------------- | --- |
| `id`              | BIGINT (PK)   | — |
| `dyeing_order_id` | BIGINT (FK)   | Induk surat PO Celup |
| `material_id`     | BIGINT (FK)   | Bahan / Kain yang diwarnai |
| `original_color`  | VARCHAR(100)  | Warna asli sebelum celup |
| `target_color`    | VARCHAR(100)  | Instruksi warna jadi |
| `target_style`    | VARCHAR(100)  | Style target |
| `qty_sent`        | DECIMAL(12,2) | Jumlah (Kg) kain yang dikirim |
| `unit`            | VARCHAR(20)   | Satuan |


**Tabel: `dyeing_receipts`** (Header Surat Penerimaan Hasil Celup)


| Kolom             | Tipe        | Keterangan |
| ----------------- | ----------- | --- |
| `id`              | BIGINT (PK) | — |
| `dyeing_order_id` | BIGINT (FK) | Dokumen pengiriman celup asal |
| `received_date`   | DATE        | Tanggal barang diterima kembali |
| `note`            | TEXT        | Catatan penerimaan |
| `created_by`      | BIGINT (FK) | User yang menginput |


> **Catatan:** Mendukung *partial receipt* — beberapa kali terima per satu order.

**Tabel: `dyeing_receipt_items`** (Detail Kalkulasi Hasil Celup / Shrinkage)


| Kolom                  | Tipe          | Keterangan |
| ---------------------- | ------------- | --- |
| `id`                   | BIGINT (PK)   | — |
| `dyeing_receipt_id`    | BIGINT (FK)   | Induk dokumen terima celup |
| `dyeing_order_item_id` | BIGINT (FK)   | Relasi ke detail pengiriman |
| `qty_received`         | DECIMAL(12,2) | Jumlah kain matang yang kembali |
| `qty_loss`             | DECIMAL(12,2) | Qty bahan susut (shrinkage) |
| `qty_rejected`         | DECIMAL(12,2) | Qty bahan reject. Jika ada, otomatis trigger pembuatan Dyeing Order retur. |


---

#### 5. Tabel Modul Produksi (Manufacturing Execution)

**Tabel: `productions`** (Header SPK Produksi)


| Kolom                    | Tipe          | Keterangan |
| ------------------------ | ------------- | --- |
| `id`                     | BIGINT (PK)   | — |
| `purchase_order_item_id` | BIGINT (FK)   | Detail pesanan klien yang dieksekusi |
| `spk_number`             | VARCHAR(50)   | Nomor SPK unik |
| `target_qty`             | DECIMAL(12,2) | Target kuantitas (Yds/Pcs) |
| `target_qty_kg`          | DECIMAL(12,2) | Target kuantitas dalam Kg |
| `route_type`             | VARCHAR(50)   | `Standard Route` atau `Tipped Route` |
| `status`                 | VARCHAR(50)   | `pending`, `in_progress`, `completed` |
| `material_issued_at`     | TIMESTAMP     | Waktu material dikeluarkan dari gudang |
| `material_issued_by`     | BIGINT (FK)   | User yang mengeluarkan material |
| `booking_override`       | VARCHAR(50)   | Status override: `null`, `requested`, `approved`, `rejected` |


> **Route Logic (Auto-generate):**
> - **Tipped Route** (drawcord/tip/plastik/besi): Spinning → Rajut/Mesin → Potong (Tip End) → Packing
> - **Standard Route** (elastic/webbing/herringbone): Spinning → Rajut/Mesin → Packing

**Tabel: `production_steps`** (Tahapan Routing Mesin / MES)


| Kolom           | Tipe          | Keterangan |
| --------------- | ------------- | --- |
| `id`            | BIGINT (PK)   | — |
| `production_id` | BIGINT (FK)   | SPK Induk |
| `step_name`     | VARCHAR(50)   | `Spinning`, `Rajut/Mesin`, `Potong (Tip End)`, `Packing` |
| `step_order`    | INT           | Urutan step |
| `status`        | VARCHAR(50)   | `pending`, `in_progress`, `completed` |
| `input_qty`     | DECIMAL(12,2) | Kuantitas masuk ke mesin |
| `output_qty`    | DECIMAL(12,2) | Kuantitas keluar dari mesin |
| `loss_qty`      | DECIMAL(12,2) | Qty susut (auto-kalkulasi: `input_qty` - `output_qty`) |
| `unit`          | VARCHAR(20)   | Satuan |
| `loss_reason`   | TEXT          | Alasan susut |
| `notes`         | TEXT          | Catatan tambahan |
| `processed_by`  | BIGINT (FK)   | User yang memproses |
| `processed_at`  | TIMESTAMP     | Waktu pemrosesan |


**Tabel: `production_step_materials`** *(BARU)* (Material yang Digunakan per Step)


| Kolom                | Tipe          | Keterangan |
| -------------------- | ------------- | --- |
| `id`                 | BIGINT (PK)   | — |
| `production_step_id` | BIGINT (FK)   | Step produksi terkait |
| `material_id`        | BIGINT (FK)   | Material yang digunakan |
| `color`              | VARCHAR(100)  | Warna material |
| `input_qty`          | DECIMAL(12,2) | Qty material masuk |
| `output_qty`         | DECIMAL(12,2) | Qty material keluar |
| `loss`               | DECIMAL(12,2) | Qty material terbuang |
| `unit`               | VARCHAR(20)   | Satuan |


---

#### 6. Tabel Modul Logistik (Pengiriman / Surat Jalan)

**Tabel: `delivery_orders`** *(DIPERBARUI — Multi-PO Support)*


| Kolom               | Tipe                 | Keterangan |
| ------------------- | -------------------- | --- |
| `id`                | BIGINT (PK)          | — |
| `buyer_id`          | BIGINT (FK → buyers) | *(BARU)* Relasi langsung ke Buyer (Multi-PO) |
| `do_sequence`       | VARCHAR(20)          | *(BARU)* Sequence number unik bulanan (format: `YYMMXXX`) |
| `purchase_order_id` | BIGINT (FK)          | Relasi ke PO (nullable — legacy, sekarang multi-PO) |
| `do_number`         | VARCHAR(50)          | Nomor Surat Jalan. Format: `SJ-PGA-{do_sequence}` |
| `invoice_number`    | VARCHAR(50)          | *(BARU)* Nomor Invoice otomatis. Format: `0001/PGA/VI/2026`. Reset tiap tahun baru. |
| `delivery_date`     | DATE                 | Tanggal jadwal kirim |
| `driver_name`       | VARCHAR(100)         | Nama supir |
| `license_plate`     | VARCHAR(20)          | Nomor polisi kendaraan |
| `package_qty`       | INT                  | Jumlah kemasan |
| `note`              | TEXT                 | Catatan pengiriman |
| `created_by`        | VARCHAR(100)         | Nama user pembuat |
| `status`            | VARCHAR(50)          | `pending_approval`, `needs_revision`, `approved`, `sedang_dikirim`, `selesai` |
| `revision_note`     | TEXT                 | Catatan revisi |


**Tabel: `delivery_order_items`** *(DIPERBARUI)*


| Kolom                    | Tipe          | Keterangan |
| ------------------------ | ------------- | --- |
| `id`                     | BIGINT (PK)   | — |
| `delivery_order_id`      | BIGINT (FK)   | Surat Jalan induk |
| `purchase_order_item_id` | BIGINT (FK)   | Target item pesanan (Fulfillment) |
| `delivered_qty`          | DECIMAL(12,2) | Kuantitas aktual yang dikirimkan (Kg) |
| `delivered_qty_buyer`    | DECIMAL(12,2) | *(BARU)* Kuantitas dalam satuan Buyer (Yds/Pcs). Digunakan pada Invoice. |
| `package_qty`            | INT           | *(BARU)* Jumlah kemasan per item |


---

#### 7. Tabel Utilitas (Sistem & Logs)

**Tabel: `activity_logs`** (Riwayat Jejak Aktivitas User)


| Kolom         | Tipe         | Keterangan |
| ------------- | ------------ | --- |
| `id`          | BIGINT (PK)  | — |
| `user_id`     | BIGINT (FK)  | Aktor yang melakukan aksi |
| `user_name`   | VARCHAR(255) | Nama user (denormalized) |
| `action`      | VARCHAR(255) | Jenis aksi (`Update PO`, `Delete SPK`, dll) |
| `model_type`  | VARCHAR(150) | Tabel yang diubah (Polymorphic) |
| `model_id`    | BIGINT       | ID dari tabel yang diubah |
| `description` | TEXT         | Keterangan aksi |
| `old_values`  | JSON         | Data lama (untuk forensik audit) |
| `new_values`  | JSON         | Data baru |
| `ip_address`  | VARCHAR(45)  | IP Address aktor |
| `user_agent`  | TEXT         | Browser / device info |


**Tabel: `notifications`** (Notifikasi Lonceng Web)


| Kolom             | Tipe         | Keterangan |
| ----------------- | ------------ | --- |
| `id`              | UUID (PK)    | — |
| `type`            | VARCHAR(255) | Nama class Notification |
| `notifiable_type` | VARCHAR(255) | Polymorphic (Biasanya ke `User`) |
| `notifiable_id`   | BIGINT       | User ID yang menerima |
| `data`            | TEXT         | Payload pesan notifikasi (JSON) |
| `read_at`         | TIMESTAMP    | Waktu notifikasi dibaca |


**Daftar Notification Classes:**





---

## 5. BUSINESS PROCESS FLOW

### 5.1 Alur Utama: Dari Pesanan Masuk Hingga Barang Terkirim

```
[BUYER] → Menyampaikan pesanan
    │
    ▼
[ADMIN PO] → Buat Purchase Order (PO)
    │          └─ Status: Submitted
    │          └─ Auto-Generate: SC, SPK, PI
    │          └─ Auto-Generate: po_sequence (YYMMXXX)
    │
    ▼
[SISTEM] → Kirim Notifikasi ke Semua Atasan
    │
    ▼
[ATASAN] → Review PO
    ├── ✅ APPROVE → Status: Approved
    │     └─ Lock semua dokumen SC/SPK/PI
    │     └─ Auto-generate Production entries & steps
    │     └─ Notifikasi ke Gudang, Produksi, Admin PO
    └── ❌ REJECT  → Status: Revision → kembali ke Admin PO
    │
    ▼
[STAFF PRODUKSI] → Issue Material (ambil bahan dari Gudang)
    │                 └─ stock_movements: type = OUT
    │
    ▼
[STAFF PRODUKSI] → Eksekusi tahapan mesin secara berurutan:
    │   1. SPINNING     — Persiapan benang
    │   2. RAJUT/MESIN  — Proses rajut/tenun
    │   3. POTONG (Tip End) — Khusus produk Drawcord (opsional)
    │   4. PACKING      — Packing barang jadi (output_qty akhir)
    │                   └─ Status Produksi: Completed
    │
    ▼
[ADMIN GUDANG] → Buat Delivery Order (Surat Jalan)
    │          └─ Sumber: barang yang sudah ter-PACKING
    │          └─ Mendukung Multi-PO per Buyer
    │          └─ Auto-Generate Invoice Number (0001/PGA/VI/2026)
    │
    ▼
[ADMIN PO / ATASAN] → Approve Surat Jalan
    │
    ▼
[ADMIN PO] → Cetak Surat Jalan / Invoice / Label Kardus (PDF)
    │          └─ Status DO: Sedang Dikirim / Selesai
    │
    ▼
[SISTEM] → Auto-check: apakah delivered_qty ≥ target_qty?
    ├── YA  → PO delivery_status = COMPLETED (Auto-close PO)
    └── TIDAK → PO delivery_status = PARTIAL, menunggu pengiriman berikutnya
```

### 5.2 Alur Khusus: Maklon Celup (Dyeing Eksternal)

```
[STAFF PRODUKSI] → Barang selesai RAJUT/MESIN (Kain Greige)
    │
    ▼
[ADMIN PO] → Buat PO Celup (Dyeing Order) ke Pabrik Celup eksternal
    │               └─ Nomor: PFT-YYMMXXX
    │               └─ Barang fisik dikirim keluar
    │               └─ stock_movements: dyeing_out
    │
    ▼
[PABRIK CELUP] → Proses pencelupan (hari ke-N)
    │
    ▼
[ADMIN GUDANG] → Input penerimaan hasil celup (Dyeing Receipt)
    │               ├─ Input: qty_received (kain masuk)
    │               ├─ Input: qty_loss (susut/shrinkage)
    │               └─ Input: qty_rejected (kain reject)
    │               └─ stock_movements: dyeing_in
    │
    ▼
[SISTEM] → Jika ada reject?
    ├── YA  → Auto-buat Dyeing Order baru (retur: PFT-YYMMXXX-R)
    └── TIDAK → Lanjutkan ke tahap berikutnya
```

### 5.3 Alur Mutasi Stok Gudang

```
Bahan baku tiba dari supplier
    │
    ▼
[ADMIN GUDANG] → Input Penerimaan Bahan Baku (Material Receipt)
    │             └─ stock_movements: movement_type = receipt
    │             └─ material_stocks: qty += received_qty
    │
    ▼
Produksi dimulai (Issue Material)
    │
    ▼
[STAFF PRODUKSI] → Keluarkan material dari gudang
    │               └─ stock_movements: movement_type = adjustment / loss
    │               └─ material_stocks: qty -= issued_qty
    │
    ▼
Pengiriman Celup
    │
    ▼
[ADMIN PO] → Kirim material ke pabrik celup
    │          └─ stock_movements: movement_type = dyeing_out
    │          └─ material_stocks: qty -= sent_qty
    │
    ▼
Penerimaan Celup
    │
    ▼
[ADMIN GUDANG] → Terima hasil celup
    │              └─ stock_movements: movement_type = dyeing_in
    │              └─ material_stocks: qty += received_qty
    │
    ▼
Setiap perubahan stok tercatat di tabel stock_movements (Audit Trail)
    └─ stock_before, stock_after, reference_type, reference_id
```

### 5.4 Alur Revision Request (PO yang Sudah Approved)

```
[ADMIN PO] → PO sudah di-approve, ternyata ada kesalahan data
    │
    ▼
[ADMIN PO] → Request Revision (kirim alasan revisi)
    │          └─ revision_request_reason diisi
    │          └─ revision_requested_at di-set
    │
    ▼
[ATASAN] → Review permintaan revisi
    ├── ✅ GRANT  → Status PO: Revision (bisa diedit kembali)
    └── ❌ REJECT → PO tetap Approved, tidak bisa diedit
```

### 5.5 Alur Dokumen Cetak pada PO

```
[PO APPROVED]
    │
    ├── 📄 Sales Confirmation (SC)
    │     └─ Nomor: SC-{po_sequence}
    │     └─ Status: locked
    │
    ├── 📄 Surat Perintah Kerja (SPK)
    │     └─ Nomor: SPK-{po_sequence}
    │     └─ Status: locked
    │
    └── 📄 Proforma Invoice (PI)
          └─ Nomor: PI-{po_sequence}
          └─ Status: locked
```

### 5.6 Alur Dokumen Cetak pada Surat Jalan

```
[SURAT JALAN DIBUAT]
    │
    ├── 📄 Surat Jalan (Portrait)
    │     └─ Nomor: SJ-PGA-{do_sequence}
    │     └─ Format: Potrait A4
    │
    ├── 📄 Invoice
    │     └─ Nomor: 0001/PGA/VI/2026 (Auto-generate, reset tahunan)
    │     └─ Harga diambil dari PO (price_per_unit × delivered_qty_buyer)
    │     └─ Mendukung PPN 11%
    │     └─ Kolom PO No. dengan rowspan otomatis
    │
    └── 📄 Label Kardus (Landscape)
          └─ Label cetak per-item untuk ditempel di kardus pengiriman
```

### 5.7 Alur Booking Override (Produksi)

```
[STAFF PRODUKSI] → Ingin memproduksi item yang materialnya belum ready
    │
    ▼
[STAFF PRODUKSI] → Request Override
    │               └─ booking_override = 'requested'
    │
    ▼
[ATASAN / ADMIN PO] → Review Override
    ├── ✅ APPROVE → booking_override = 'approved', produksi bisa jalan
    └── ❌ REJECT  → booking_override = 'rejected'
```

---

## 6. API DOCUMENTATION

> ⚠️ **Catatan:** PGA System menggunakan **Inertia.js** sebagai protokol komunikasi utama antara Laravel dan React. Endpoint berikut mengembalikan respon komponen Inertia, namun memiliki struktur body yang sama untuk integrasi REST di masa depan.

### 6.1 Base URL & Headers

```
Base URL (Production) : https://erp.ptpga.co.id
Base URL (Development): http://localhost:8000

Headers Wajib (Jika via Axios internal):
  Content-Type : application/json
  Accept       : application/json
  X-CSRF-TOKEN : {csrf_token}
```

### 6.2 Authentication


| Endpoint | Method | Deskripsi |
| --- | --- | --- |
| `/login` | POST | Login dan mendapatkan sesi autentikasi |
| `/logout` | POST | Mengakhiri sesi pengguna |


### 6.3 Modul Purchase Order


| Endpoint | Method | Deskripsi | Role |
| --- | --- | --- | --- |
| `/purchase-orders/orders` | GET | Daftar seluruh PO | admin_po, atasan, super_admin |
| `/purchase-orders/orders` | POST | Buat PO baru | admin_po, super_admin |
| `/purchase-orders/orders/{id}` | GET | Detail PO (termasuk dokumen SC/SPK/PI) | Semua role |
| `/purchase-orders/orders/{id}` | PUT | Update PO | admin_po, super_admin |
| `/purchase-orders/orders/{id}` | DELETE | Hapus PO | super_admin |
| `/purchase-orders/orders/autosave` | POST | Autosave draft PO | admin_po, super_admin |
| `/purchase-orders/orders/{id}/complete` | POST | Mark PO completed | admin_po, super_admin |
| `/purchase-orders/orders/{id}/cancel` | POST | Cancel PO | admin_po, super_admin |
| `/purchase-orders/orders/{id}/request-revision` | POST | Request revisi PO approved | admin_po, super_admin |
| `/purchase-orders/orders/{id}/material-shortages` | GET | Lihat material yang kurang | admin_po, atasan, super_admin |


### 6.4 Modul Approval


| Endpoint | Method | Deskripsi | Role |
| --- | --- | --- | --- |
| `/approvals` | GET | Dashboard persetujuan | atasan, super_admin |
| `/approvals/{id}` | GET | Detail PO yang perlu di-approve | atasan, super_admin |
| `/approvals/{id}/approve` | POST | Approve PO | atasan, super_admin |
| `/approvals/{id}/reject` | POST | Reject PO | atasan, super_admin |
| `/approvals/{id}/grant-revision` | POST | Izinkan revisi PO | atasan, super_admin |
| `/approvals/{id}/reject-revision` | POST | Tolak permintaan revisi | atasan, super_admin |


### 6.5 Modul Maklon Celup (Dyeing)


| Endpoint | Method | Deskripsi | Role |
| --- | --- | --- | --- |
| `/purchase-orders/dyeing-orders` | GET | Daftar PO Celup | Semua role |
| `/purchase-orders/dyeing-orders/{id}` | GET | Detail PO Celup | Semua role |
| `/purchase-orders/dyeing-orders` | POST | Buat PO Celup baru | admin_po, super_admin |
| `/purchase-orders/dyeing-orders/{id}` | PUT | Update PO Celup | admin_po, super_admin |
| `/purchase-orders/dyeing-orders/{id}` | DELETE | Hapus PO Celup | admin_po, super_admin |
| `/purchase-orders/dyeing-orders/autosave` | POST | Autosave draft PO Celup | admin_po, super_admin |
| `/purchase-orders/dyeing-orders/{id}/cancel` | POST | Cancel PO Celup | admin_po, super_admin |
| `/warehouse/dyeing-orders/receive` | GET | Daftar PO Celup siap diterima | admin_gudang, super_admin |
| `/warehouse/dyeing-orders/{id}/receive` | GET | Form penerimaan celup | admin_gudang, super_admin |
| `/warehouse/dyeing-orders/{id}/receive` | POST | Input penerimaan celup | admin_gudang, super_admin |


### 6.6 Modul Gudang (Warehouse)


| Endpoint | Method | Deskripsi | Role |
| --- | --- | --- | --- |
| `/warehouse/dashboard` | GET | Dashboard Gudang | admin_gudang, atasan, super_admin |
| `/warehouse/operations` | GET | Halaman Operasi Gudang | admin_gudang, atasan, super_admin |
| `/warehouse/stocks` | GET | Daftar stok material | admin_gudang, atasan, super_admin |
| `/warehouse/stock-movements` | GET | Riwayat mutasi stok | admin_gudang, atasan, super_admin |
| `/warehouse/spk` | GET | Daftar SPK untuk Gudang | admin_gudang, atasan, super_admin |
| `/warehouse/material-receipts` | GET | Daftar penerimaan bahan | admin_gudang, atasan, super_admin |
| `/warehouse/material-receipts/create` | GET | Form input penerimaan | admin_gudang, super_admin |
| `/warehouse/material-receipts` | POST | Simpan penerimaan bahan | admin_gudang, super_admin |
| `/warehouse/material-receipts/{id}/edit` | GET | Edit penerimaan (Super Admin) | super_admin |
| `/warehouse/material-receipts/{id}` | PUT | Update penerimaan | super_admin |
| `/warehouse/material-receipts/{id}` | DELETE | Hapus penerimaan | super_admin |
| `/warehouse/suppliers` | CRUD | Kelola data supplier | admin_gudang, atasan, super_admin |
| `/warehouse/materials` | CRUD | Kelola data material | admin_gudang, atasan, super_admin |


### 6.7 Modul Produksi (Production)


| Endpoint | Method | Deskripsi | Role |
| --- | --- | --- | --- |
| `/production/dashboard` | GET | Dashboard produksi | Semua role |
| `/production` | GET | Daftar SPK produksi | Semua role |
| `/production/{id}` | GET | Detail produksi | Semua role |
| `/production/{id}/start` | POST | Issue material & mulai produksi | produksi, super_admin |
| `/production/{id}/cancel-issue-material` | POST | Batalkan issue material | produksi, super_admin |
| `/production/{id}/steps/{stepId}/start` | POST | Mulai tahapan mesin | produksi, super_admin |
| `/production/{id}/steps/{stepId}` | POST | Update output tahapan | produksi, super_admin |
| `/production/{id}/steps/{stepId}/rollback` | POST | Rollback tahapan | produksi, super_admin |
| `/production/{id}/request-override` | POST | Request booking override | produksi, super_admin |
| `/production/{id}/approve-override` | POST | Approve override | atasan, admin_po, super_admin |
| `/production/{id}/reject-override` | POST | Reject override | atasan, admin_po, super_admin |


### 6.8 Modul Pengiriman (Delivery Orders)


| Endpoint | Method | Deskripsi | Role |
| --- | --- | --- | --- |
| `/purchase-orders/delivery-orders` | GET | Daftar Surat Jalan | Semua role |
| `/purchase-orders/delivery-orders/buyer/{buyer}` | GET | Antrean pengiriman per Buyer | Semua role |
| `/purchase-orders/orders/{poId}/delivery-orders/create` | GET | Form buat Surat Jalan | admin_gudang, super_admin |
| `/purchase-orders/orders/{poId}/delivery-orders` | POST | Simpan Surat Jalan baru | admin_gudang, super_admin |
| `/purchase-orders/delivery-orders/{id}` | GET | Detail Surat Jalan (+ Invoice, Label) | Semua role |
| `/purchase-orders/delivery-orders/{id}/edit` | GET | Edit Surat Jalan | admin_gudang, super_admin |
| `/purchase-orders/delivery-orders/{id}` | PUT | Update Surat Jalan | admin_gudang, super_admin |
| `/purchase-orders/delivery-orders/{id}` | DELETE | Hapus Surat Jalan | admin_gudang, super_admin |
| `/purchase-orders/delivery-orders/{id}/approve` | POST | Approve Surat Jalan | atasan, admin_po, super_admin |
| `/purchase-orders/delivery-orders/{id}/reject` | POST | Reject Surat Jalan | atasan, admin_po, super_admin |
| `/purchase-orders/delivery-orders/{id}/dispatch` | POST | Dispatch / kirim | Semua role |
| `/purchase-orders/delivery-orders/{id}/complete` | POST | Tandai selesai | Semua role |
| `/purchase-orders/delivery-orders/{id}/force-status` | POST | Force status (bypass) | super_admin |


### 6.9 Modul Lainnya


| Endpoint | Method | Deskripsi | Role |
| --- | --- | --- | --- |
| `/dashboard` | GET | Dashboard utama | Semua role (auth) |
| `/users` | CRUD | Manajemen user | super_admin |
| `/buyers` | CRUD | Master data buyer | admin_po, super_admin |
| `/products` | CRUD | Master data produk | admin_po, super_admin |
| `/profile` | GET/PATCH | Edit profil user | Semua role |
| `/notifications/{id}/mark-as-read` | POST | Tandai notif dibaca | Semua role |
| `/notifications/mark-all-as-read` | POST | Tandai semua notif dibaca | Semua role |


### 6.10 Status Codes Referensi


| Kode | Makna | Kapan Terjadi |
| --- | --- | --- |
| `200` | OK | GET, PATCH berhasil |
| `302` | Found (Redirect Berhasil) | Sukses menyimpan form di Inertia |
| `401` | Unauthorized | Sesi belum ada atau sudah habis |
| `403` | Forbidden | Role tidak mencukupi |
| `404` | Not Found | ID resource tidak ada |
| `419` | Page Expired | Session / CSRF Token tidak valid |
| `422` | Unprocessable Entity | Field wajib kosong / tipe data salah |
| `500` | Internal Server Error | Cek Laravel log di `storage/logs/laravel.log` |


---

## 7. SECURITY & AUTHENTICATION

### 7.1 Metode Autentikasi

PGA System menggunakan **Laravel Session-Based Authentication** melalui **Laravel Breeze** — metode autentikasi bawaan Laravel yang paling aman untuk aplikasi web monolitik berbasis Inertia.js.

| Aspek                  | Detail                                                            |
|------------------------|-------------------------------------------------------------------|
| **Metode Auth**        | Laravel Session (Cookie-based) via Breeze                         |
| **Proteksi CSRF**      | Token CSRF otomatis di setiap form & request mutating             |
| **Enkripsi Password**  | Bcrypt (via `Hash::make()`) — satu arah, tidak bisa di-*decrypt* |
| **Session Driver**     | Database (dikonfigurasi di `config/session.php`)                  |
| **Single Session**     | `SingleSessionEnforcer` middleware — hanya 1 sesi aktif per user  |

### 7.2 Role-Based Access Control (RBAC)

Otorisasi dilakukan menggunakan middleware kustom `RoleMiddleware` yang mengecek `role`.

```
Request masuk
    │
    ▼
Middleware: auth (cek apakah user sudah login)
    │
    ▼
Middleware: role:admin_po,atasan,super_admin (cek apakah role user sesuai)
    │
    ▼
Controller → Service Layer
```

**Contoh penerapan middleware di Route Laravel:**
```php
// Hanya Atasan dan Superadmin yang bisa approve PO
Route::patch('/purchase-orders/{id}/approve', [PurchaseOrderController::class, 'approve'])
    ->middleware(['auth', 'role:atasan,super_admin']);
```

### 7.3 Proteksi Keamanan Lainnya


| Ancaman | Perlindungan dalam PGA System |
| --- | --- |
| **CSRF Attack** | `VerifyCsrfToken` middleware aktif di semua POST/PUT/PATCH/DELETE |
| **XSS Attack** | Output React.js di-*escape* otomatis saat render JSX |
| **SQL Injection** | Seluruh query menggunakan Eloquent ORM / Query Builder (parameterized) |
| **Mass Assignment** | Setiap Model Laravel mendefinisikan `$fillable` secara eksplisit |
| **Security Headers** | `SecurityHeaders` middleware menambahkan header keamanan HTTP (X-Frame-Options, dll) |
| **Session Hijacking** | `SingleSessionEnforcer` mencegah multi-login dengan akun yang sama |
| **Brute Force** | Laravel rate limiting pada endpoint login |


### 7.4 Business Logic Services

Logika bisnis kritis dienkapsulasi dalam *Service Layer* agar terpisah dari Controller:


| Service | Fungsi |
| --- | --- |
| `ApprovalService` | Logika approval/reject PO, lock dokumen, trigger notifikasi |
| `DocumentService` | Auto-generate isi dokumen SC, SPK, PI dalam format JSON |
| `DyeingService` | Logika kirim celup, terima celup, reject & retur otomatis |
| `PurchaseOrderService` | CRUD PO, kalkulasi total, manage items/materials, autosave |
| `StockService` | Mutasi stok (in/out), audit trail stock_movements, atomic DB transactions |
| `InvoiceService` | (Placeholder untuk integrasi invoice masa depan) |
| `ProductionService` | (Placeholder untuk logika produksi kompleks) |


---

## 8. DEPLOYMENT & INSTALLATION GUIDE

### 8.1 System Requirements

#### Server / VPS

| Komponen     | Minimum          | Rekomendasi          |
|--------------|------------------|----------------------|
| OS           | Ubuntu 20.04 LTS | Ubuntu 22.04 LTS    |
| RAM          | 2 GB             | 4 GB                |
| Web Server   | Nginx 1.18+      | Nginx 1.24+         |
| PHP          | 8.3+             | 8.4                 |
| MySQL        | 8.0+             | 8.0 / MariaDB 10.6  |
| Node.js      | 18 LTS           | 20 LTS              |

---

### 8.2 Setup di Local Environment (Developer Baru)

Ikuti langkah-langkah berikut secara berurutan.

#### Langkah 1 — Clone Repository

```bash
git clone https://github.com/MiewRBN/PGA.git
cd PGA/sistem-produksi
```

#### Langkah 2 — Install Dependencies

```bash
composer install
npm install
```

#### Langkah 3 — Konfigurasi Environment

```bash
cp .env.example .env
php artisan key:generate
```

Edit file `.env` sesuai konfigurasi database lokal kamu.

#### Langkah 4 — Setup Database

```bash
# Jalankan migrations & isi data awal / dummy data
php artisan migrate --seed
```

#### Langkah 5 — Jalankan Server

Buka 2 tab terminal untuk menjalankan backend dan frontend sekaligus:

```bash
# Terminal 1
npm run dev

# Terminal 2
php artisan serve
```

Akses di browser: **http://localhost:8000**

---

### 8.3 Deployment ke Server Produksi (Ubuntu + Nginx)

#### Langkah 1 — Upload Kode ke Server

```bash
ssh user@your-server-ip
cd /var/www/pga-system
git pull origin main
```

#### Langkah 2 — Install Dependencies di Server

```bash
composer install --optimize-autoloader --no-dev
npm install
npm run build
```

#### Langkah 3 — Konfigurasi `.env` Produksi & Cache

```bash
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

#### Langkah 4 — Konfigurasi Permission Nginx

```bash
sudo chown -R www-data:www-data /var/www/pga-system
sudo chmod -R 775 /var/www/pga-system/storage
sudo chmod -R 775 /var/www/pga-system/bootstrap/cache
```

---

## 📝 CHANGELOG


| Versi | Tanggal | Perubahan |
| --- | --- | --- |
| 1.0.0 | 20 Juni 2026 | Rilis dokumentasi awal — mencakup Section 1–8 |
| 1.1.0 | 25 Juni 2026 | Konsolidasi 4 dokumen menjadi 1. Tambah: Multi-PO DO, Invoice, Label Kardus, PO Item Sizes, Prod. Step Materials, Override, Revision, dll. |


---

## 👥 KONTRIBUTOR

| Nama                        | Role                                      | Tanggal     |
|-----------------------------|-------------------------------------------|-------------|
| Tim Pengembang PT PGA       | Software Developer & Technical Writer     | Juni 2026   |

---

*Dokumen ini bersifat konfidensial dan hanya untuk penggunaan internal PT. Perfect Garmen Accessories.*

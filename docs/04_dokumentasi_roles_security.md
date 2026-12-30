# Dokumentasi Roles, Keamanan & Access Control — Sistem ERP PT PGA
## Part 4: User Roles, Security, Data Integrity & Frontend Pages

---

## 1. User Roles

Sistem memiliki **5 role** dengan tanggung jawab dan akses yang berbeda:

### 1.1 Detail Role

| Role | Kode | Tanggung Jawab |
|---|---|---|
| **Super Admin** | `super_admin` | Akses penuh ke seluruh sistem, manajemen user, override semua aturan bisnis |
| **Admin PO** | `admin_po` | Input dan kelola Purchase Order, kirim celup, manage master data buyer/product, approve Surat Jalan |
| **Admin Gudang** | `admin_gudang` | Terima bahan baku, terima hasil celup, buat Surat Jalan, lihat stok & SPK |
| **Atasan** | `atasan` | Approve/Reject PO, monitoring semua modul, akses dashboard portal |
| **Produksi** | `produksi` | Tracking progress produksi, update step produksi, lihat SPK dan PO |

### 1.2 Dashboard Behavior per Role

```mermaid
flowchart TD
    LOGIN["User Login"] --> CHECK{"Cek Role"}
    
    CHECK -->|super_admin| PORTAL["Dashboard Portal
    (Semua modul terlihat)"]
    
    CHECK -->|admin_gudang| GUDANG["Redirect → Warehouse Dashboard
    (Langsung ke modul gudang)"]
    
    CHECK -->|admin_po| PO["Redirect → Daftar PO
    (Langsung ke modul PO)"]
    
    CHECK -->|atasan| PORTAL
    
    CHECK -->|produksi| PORTAL

    style LOGIN fill:#6366F1,color:#fff
    style PORTAL fill:#10B981,color:#fff
    style GUDANG fill:#3B82F6,color:#fff
    style PO fill:#F59E0B,color:#fff
```

---

## 2. Access Control Matrix

### 2.1 Modul vs Role

| Modul | Super Admin | Admin PO | Admin Gudang | Atasan | Produksi |
|---|:---:|:---:|:---:|:---:|:---:|
| **Dashboard Portal** | ✅ Full | ❌ Redirect | ❌ Redirect | ✅ Full | ✅ Full |
| **User Management** | ✅ CRUD | ❌ | ❌ | ❌ | ❌ |
| **Master Data Buyer** | ✅ CRUD | ✅ CRUD | ❌ | ❌ | ❌ |
| **Master Data Product** | ✅ CRUD | ✅ CRUD | ❌ | ❌ | ❌ |
| **Master Data Supplier** | ✅ CRUD | ❌ | ✅ CRUD | ✅ View | ❌ |
| **Master Data Material** | ✅ CRUD | ❌ | ✅ CRUD | ✅ View | ❌ |
| **PO - Daftar & Detail** | ✅ Full | ✅ Full | ✅ View Only | ✅ Full | ✅ View Only |
| **PO - Create/Edit** | ✅ Full | ✅ Full | ❌ | ❌ | ❌ |
| **PO - Delete** | ✅ Full | ✅ (submitted only) | ❌ | ❌ | ❌ |
| **PO - Mark Complete** | ✅ Full | ✅ Full | ❌ | ✅ Full | ❌ |
| **Approval PO** | ✅ Full | ❌ | ❌ | ✅ Approve/Reject | ❌ |
| **Dyeing - Create/Edit** | ✅ Full | ✅ Full | ❌ | ❌ | ❌ |
| **Dyeing - View** | ✅ Full | ✅ Full | ✅ View Only | ✅ View Only | ✅ View Only |
| **Dyeing Receipt (Terima)** | ✅ Full | ❌ | ✅ Full | ✅ Full | ❌ |
| **Warehouse Dashboard** | ✅ Full | ❌ | ✅ Full | ✅ Full | ❌ |
| **Material Receipt** | ✅ Full (CRUD) | ❌ | ✅ Create Only | ✅ View | ❌ |
| **Material Receipt Edit/Delete** | ✅ Full | ❌ | ❌ | ❌ | ❌ |
| **Stock & Movements** | ✅ Full | ❌ | ✅ View | ✅ View | ❌ |
| **Production Dashboard** | ✅ Full | ❌ | ❌ | ✅ View | ✅ Full |
| **Production Tracking** | ✅ Full | ❌ | ❌ | ✅ View | ✅ Full |
| **Production Start/Update** | ✅ Full | ❌ | ❌ | ❌ | ✅ Full |
| **Delivery Order - Create** | ✅ Full | ❌ | ✅ Full | ✅ View | ❌ |
| **Delivery Order - Approve** | ✅ Full | ✅ Approve/Reject | ❌ | ❌ | ❌ |
| **Delivery Order - Print** | ✅ Full | ✅ Full | ✅ Full | ✅ Full | ✅ Full |
| **Delivery Order - Force Status** | ✅ Full | ❌ | ❌ | ❌ | ❌ |
| **Profile** | ✅ Edit Own | ✅ Edit Own | ✅ Edit Own | ✅ Edit Own | ✅ Edit Own |
| **Notifications** | ✅ Full | ✅ Full | ✅ Full | ✅ Full | ✅ Full |

### 2.2 Privilege Khusus Super Admin

> [!CAUTION]
> **Super Admin** memiliki kemampuan override yang tidak dimiliki role lain:

| Privilege | Deskripsi |
|---|---|
| Edit PO di semua status | Bisa edit bahkan saat sudah approved |
| Delete PO di semua status | Bisa hapus bahkan saat sudah approved |
| Edit/Delete material receipt | CRUD penuh tanpa batasan |
| Force Status Surat Jalan | Paksa ubah status SJ ke status manapun |
| Reject PO di semua status | Bisa reject bukan hanya saat submitted |
| User Management | Satu-satunya role yang bisa CRUD users |

---

## 3. Security Mechanisms

### 3.1 Authentication

| Mekanisme | Implementasi |
|---|---|
| **Auth Framework** | Laravel Breeze (React + Inertia.js stack) |
| **Password Hashing** | bcrypt dengan 12 rounds (`BCRYPT_ROUNDS=12`) |
| **Session Driver** | Database-backed sessions |
| **Session Lifetime** | 120 menit (2 jam) |
| **Email Verification** | Middleware `verified` pada semua route terproteksi |

### 3.2 Session Security

```mermaid
flowchart LR
    A["User Login\n(Device A)"] --> B["Session Created\n(Database)"]
    B --> C["User Login\n(Device B)"]
    C --> D["SingleSessionEnforcer\nInvalidate Session A"]
    D --> E["Hanya Session B\nyang aktif"]

    style D fill:#EF4444,color:#fff
```

**SingleSessionEnforcer** memastikan:
- Satu user hanya boleh punya **satu session aktif**
- Login dari device baru akan **menghapus session lama**
- Mencegah sharing credential

### 3.3 Authorization (RBAC)

```
Route → RoleMiddleware → Controller → Service → Model

Contoh: role:super_admin,admin_po
1. RoleMiddleware check: user->role ∈ ['super_admin', 'admin_po']
2. Jika tidak cocok: abort(403)
3. Jika cocok: lanjut ke controller
4. Controller bisa melakukan pengecekan tambahan (isEditable, isDeletable)
```

### 3.4 HTTP Security Headers

Middleware `SecurityHeaders` menambahkan:

| Header | Nilai | Fungsi |
|---|---|---|
| `X-Content-Type-Options` | `nosniff` | Prevent MIME type sniffing |
| `X-Frame-Options` | `DENY` | Prevent clickjacking |
| `X-XSS-Protection` | `1; mode=block` | XSS filter browser |
| Content-Security-Policy | Konfigurasi ketat | Prevent XSS injection |

### 3.5 CSRF Protection

- Otomatis oleh Laravel untuk semua POST/PUT/PATCH/DELETE requests
- Token di-inject oleh Inertia.js secara otomatis

### 3.6 Soft Deletes

Model-model master data menggunakan `SoftDeletes`:
- `Buyer` — tidak akan menghancurkan data PO terkait
- `Supplier` — tidak akan menghancurkan data celupan terkait
- `Material` — tidak akan menghancurkan data stok/receipt terkait
- `Product` — tidak akan menghancurkan data item PO terkait

Relasi menggunakan `withTrashed()` untuk tetap menampilkan data yang sudah di-soft-delete.

---

## 4. Data Integrity & Concurrency

### 4.1 Database Transactions

Semua operasi yang melibatkan multiple tabel dibungkus dalam `DB::transaction()`:

| Operasi | Tabel yang Terlibat |
|---|---|
| Create PO | `purchase_orders`, `purchase_order_items`, `purchase_order_materials`, `products`, `documents` |
| Approve PO | `purchase_orders`, `documents`, `productions`, `production_steps` |
| Create Dyeing Order | `dyeing_orders`, `dyeing_order_items`, `material_stocks`, `stock_movements`, `dyeing_receipt_items` |
| Receive Dyeing Result | `dyeing_receipts`, `dyeing_receipt_items`, `material_stocks`, `stock_movements`, `dyeing_orders` |
| Material Receipt Store | `material_receipts`, `material_stocks`, `stock_movements` |
| Create Delivery Order | `delivery_orders`, `delivery_order_items`, `purchase_orders` |

### 4.2 Concurrency Control (Race Conditions)

```mermaid
flowchart TD
    A["Request A: reduceStock()"] --> LOCK["lockForUpdate()
    pada MaterialStock row"]
    B["Request B: reduceStock()"] --> WAIT["Menunggu lock
    dilepas oleh Request A"]
    
    LOCK --> CHECK{"Stok cukup?"}
    CHECK -->|Ya| REDUCE["Kurangi stok\nCommit transaction"]
    CHECK -->|Tidak| FAIL["RuntimeException:\nStok tidak mencukupi"]
    
    REDUCE --> RELEASE["Lock dilepas"]
    RELEASE --> WAIT
    
    WAIT --> CHECK2{"Stok cukup\n(after A)?"}
    CHECK2 -->|Ya| REDUCE2["Kurangi stok"]
    CHECK2 -->|Tidak| FAIL2["RuntimeException"]

    style LOCK fill:#F59E0B,color:#fff
    style WAIT fill:#EF4444,color:#fff
    style FAIL fill:#EF4444,color:#fff
```

| Mekanisme | Lokasi | Tujuan |
|---|---|---|
| `lockForUpdate()` | `StockService::reduceStock()` | Prevent overselling stok |
| `lockForUpdate()` | `DyeingService::generateDyeingNumber()` | Prevent duplicate numbering |
| `lockForUpdate()` | `DyeingService::generateReturnNumber()` | Prevent duplicate retur number |
| `lockForUpdate()` | `DyeingService::createDyeingOrder()` | Prevent over-reject qty |
| Collision-safe loop | `PurchaseOrderService::generatePoSequence()` | Prevent duplicate PO sequence |

### 4.3 Cascade Operations

| Aksi | Cascade |
|---|---|
| Delete PO | Delete documents → materials → items |
| Delete Delivery Order | Delete delivery_order_items |
| Update PO Number | Update linked material_receipts.receipt_number |
| Approve PO | Lock all documents, generate productions |
| Reject PO | Reset documents to draft |

---

## 5. Audit Trail

### 5.1 ActivityLog

Mencatat aksi-aksi kritis secara otomatis:

| Event | Action | Detail |
|---|---|---|
| PO disetujui | `approve` | `"APPROVE PO #XXX. SPK dan produksi telah di-generate."` |
| PO ditolak | `reject` | `"REJECT PO #XXX. Alasan: {revision_note}"` |

**Data yang dicatat:**
- `user_id` + `user_name` — siapa yang melakukan
- `action` — jenis aksi
- `model_type` + `model_id` — entitas target
- `description` — deskripsi lengkap
- `old_values` / `new_values` — data sebelum/sesudah (JSON)
- `ip_address` + `user_agent` — informasi perangkat

### 5.2 StockMovement sebagai Ledger

`StockMovement` berfungsi sebagai **immutable ledger** untuk setiap pergerakan stok:

```
[2026-06-10] receipt    +100 kg  | 0 → 100    | "Bahan masuk: MJL-2026-001"
[2026-06-11] dyeing_out  -50 kg  | 100 → 50   | "Kirim celup: PFT-2606001 — RAW WHITE → BLACK"
[2026-06-13] dyeing_in   +48 kg  | 50 → 98    | "Terima celup: PFT-2606001 — BLACK (Style A)"
[2026-06-13] dyeing_out   -5 kg  | 98 → 93    | "Retur celup (Reject): PFT-2606001-R — BLACK"
[2026-06-15] dyeing_in    +4 kg  | 93 → 97    | "Terima celup: PFT-2606001-R — BLACK (Style A)"
```

---

## 6. Frontend Pages Map

### 6.1 Struktur Halaman React

```
Pages/
├── Auth/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── ForgotPassword.jsx
│   ├── ResetPassword.jsx
│   └── VerifyEmail.jsx
│
├── Dashboard.jsx                    # Portal utama (super_admin, atasan, produksi)
│
├── Approvals/
│   ├── Index.jsx                    # Daftar PO menunggu ACC
│   └── Show.jsx                     # Detail PO untuk review
│
├── PurchaseOrders/
│   ├── Index.jsx                    # Daftar semua PO
│   ├── Create.jsx                   # Form input PO baru
│   ├── Edit.jsx                     # Form edit PO (revisi)
│   └── Show.jsx                     # Detail PO + dokumen
│
├── DeliveryOrders/
│   ├── Index.jsx                    # Daftar SJ + PO siap kirim
│   ├── Create.jsx                   # Form buat SJ
│   ├── Edit.jsx                     # Form edit SJ (revisi)
│   ├── Show.jsx                     # Detail SJ
│   └── Print.jsx                    # Layout cetak SJ
│
├── MasterData/
│   ├── Buyers.jsx                   # CRUD Buyer
│   └── Products.jsx                 # CRUD Product
│
├── Production/
│   ├── Dashboard.jsx                # Dashboard produksi
│   ├── Index.jsx                    # Daftar SPK/produksi
│   └── Show.jsx                     # Detail produksi + steps
│
├── Profile/
│   ├── Edit.jsx                     # Edit profil user
│   └── Partials/                    # Komponen partial profil
│
├── Users/
│   ├── Index.jsx                    # Daftar user
│   ├── Create.jsx                   # Form tambah user
│   └── Edit.jsx                     # Form edit user
│
└── Warehouse/
    ├── Dashboard.jsx                # Dashboard gudang (analytics)
    ├── Operations.jsx               # Halaman operasional
    ├── MaterialReceipts/
    │   ├── Index.jsx                # Daftar bahan masuk
    │   ├── Create.jsx               # Form input bahan masuk
    │   └── Edit.jsx                 # Form edit bahan masuk
    ├── DyeingReceipts/
    │   ├── Index.jsx                # Daftar celupan siap terima
    │   └── Create.jsx               # Form terima celupan
    ├── Stocks/
    │   └── Index.jsx                # Daftar stok gudang
    ├── StockMovements/
    │   └── Index.jsx                # Riwayat pergerakan stok
    └── Spk/
        └── Index.jsx                # SPK yang terlihat oleh gudang
```

---

## 7. Notification System Detail

### 7.1 Notification Classes

#### `NewPoSubmittedNotification`
- **Trigger:** PO baru dibuat atau PO di-revisi/re-submit
- **Penerima:** Semua user dengan role `atasan`
- **Channel:** Database
- **Content:** Informasi PO number, buyer, total amount

#### `SpkApprovedNotification`
- **Trigger:** PO di-approve oleh atasan
- **Penerima:** User dengan role `admin_gudang`, `produksi`, `admin_po`, + creator PO
- **Channel:** Database
- **Content:** Informasi SPK yang di-generate, PO terkait

#### `ProductionProgressUpdatedNotification`
- **Trigger:** Produksi dimulai (Step 1 menjadi in_progress)
- **Penerima:** User dengan role `atasan`, `admin_po`
- **Channel:** Database
- **Content:** Informasi produksi, step yang aktif

### 7.2 Notification Flow

```mermaid
sequenceDiagram
    participant AdminPO as Admin PO
    participant System as System
    participant DB as Database
    participant Atasan as Atasan
    participant Gudang as Admin Gudang
    participant Produksi as Produksi

    AdminPO->>System: Submit PO
    System->>DB: Save PO (status: submitted)
    System->>DB: Save Notification untuk Atasan
    Atasan->>System: Lihat notifikasi baru
    Atasan->>System: Approve PO
    System->>DB: PO → approved
    System->>DB: Generate Productions
    System->>DB: Save Notification untuk Gudang, Produksi, Admin PO
    
    par Parallel notifications
        Gudang->>System: Lihat notifikasi (SPK baru)
        Produksi->>System: Lihat notifikasi (SPK baru)
        AdminPO->>System: Lihat notifikasi (PO approved)
    end
    
    Produksi->>System: Mulai produksi
    System->>DB: Production → in_progress
    System->>DB: Save Notification untuk Atasan, Admin PO
```

---

## 8. Ringkasan Penomoran Dokumen

| Dokumen | Format | Contoh | Generator |
|---|---|---|---|
| PO Number | Dari customer | `MJL-2026-001` | Input manual |
| PO Sequence | `YYMMXXX` | `2606001` | `PurchaseOrderService::generatePoSequence()` |
| Sales Contract | `SC-{sequence}` | `SC-2606001` | `DocumentService` |
| SPK | `SPK-{sequence}` | `SPK-2606001` | `DocumentService` |
| Proforma Invoice | `PI-{sequence}` | `PI-2606001` | `DocumentService` |
| Dyeing Order | `PFT-YYMMXXX` | `PFT-2606001` | `DyeingService::generateDyeingNumber()` |
| Dyeing Return | `PFT-YYMMXXX-R[n]` | `PFT-2606001-R` | `DyeingService::generateReturnNumber()` |
| Surat Jalan | `SJ-PGA-{sequence}[-X]` | `SJ-PGA-2606001-A` | `DeliveryOrderController::store()` |

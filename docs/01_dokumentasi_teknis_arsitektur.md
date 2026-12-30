# Dokumentasi Teknis — Sistem ERP PT PGA
## Part 1: Arsitektur, Tech Stack & Skema Database

---

## 1. Overview Sistem

**Nama Proyek:** Sistem Produksi PT PGA (ERP Internal)  
**Database:** `sistem_produksi`  
**Deskripsi:** Sistem ERP terintegrasi untuk mengelola seluruh siklus bisnis manufaktur tekstil PT PGA — mulai dari penerimaan Purchase Order (PO) pelanggan, manajemen gudang bahan baku, proses pencelupan (dyeing), produksi, hingga pengiriman barang jadi (Surat Jalan).

### Lingkup Fungsional

| Domain | Deskripsi |
|---|---|
| **Purchase Order Management** | Input PO pelanggan, generate dokumen SC/SPK/PI, approval oleh atasan |
| **Warehouse Management** | Penerimaan bahan baku, manajemen stok, riwayat pergerakan stok |
| **Dyeing Management** | Pengiriman material ke pencelupan, penerimaan hasil celup, mekanisme retur/reject |
| **Production Tracking** | Pelacakan progress produksi per-tahap (Spinning → Rajut → Packing → Kirim) |
| **Delivery Management** | Pembuatan Surat Jalan, approval, pengiriman, dan tracking status pengiriman |
| **Approval Workflow** | Multi-level approval untuk PO dan Surat Jalan |
| **Document Generation** | Auto-generate Sales Contract, SPK, dan Proforma Invoice |
| **Notification System** | Notifikasi real-time untuk approval, progress produksi |
| **Audit Trail** | Activity log untuk semua aksi kritis |

---

## 2. Technology Stack

### Backend

| Komponen | Teknologi | Versi |
|---|---|---|
| Framework | Laravel | ^13.8 |
| PHP | PHP | ^8.3 |
| Database | MySQL | - |
| Session & Cache | Database Driver | - |
| Queue | Database Driver | - |
| Authentication | Laravel Breeze | ^2.4 |
| API Token | Laravel Sanctum | ^4.0 |
| Routing (JS) | Ziggy | ^2.0 |
| SSR Bridge | Inertia.js (Laravel) | ^2.0 |

### Frontend

| Komponen | Teknologi | Versi |
|---|---|---|
| UI Library | React | ^18.2.0 |
| SSR Bridge | Inertia.js (React) | ^2.0.0 |
| UI Components | Headless UI | ^2.0.0 |
| Styling | Tailwind CSS | ^3.2.1 |
| Build Tool | Vite | ^8.0.0 |
| Charts | Recharts | ^3.8.1 |
| PDF Export | html2pdf.js | ^0.14.0 |
| Print | react-to-print | ^3.3.0 |

### Development Tools

| Tool | Fungsi |
|---|---|
| Laravel Pint | PHP code formatting/linting |
| Laravel Pail | Real-time log viewer |
| Laravel Pao | AI coding assistant |
| PHPUnit | Unit & feature testing |
| Concurrently | Multi-process dev server |

---

## 3. Struktur Proyek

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
│   │   │   ├── HandleInertiaRequests.php
│   │   │   ├── RoleMiddleware.php         # Role-based access control
│   │   │   ├── SecurityHeaders.php        # HTTP security headers
│   │   │   └── SingleSessionEnforcer.php  # Single session per user
│   │   └── Requests/
│   ├── Models/                    # 21 Eloquent Models
│   ├── Notifications/             # 3 Notification classes
│   ├── Providers/
│   └── Services/                  # 7 Business Logic Services
│       ├── ApprovalService.php
│       ├── DocumentService.php
│       ├── DyeingService.php
│       ├── InvoiceService.php     # (placeholder)
│       ├── ProductionService.php  # (placeholder)
│       ├── PurchaseOrderService.php
│       └── StockService.php
├── database/
│   ├── migrations/                # 45 migration files
│   └── seeders/
├── resources/
│   └── js/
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
│   ├── web.php                    # 187 lines — all web routes
│   └── auth.php                   # Authentication routes (Breeze)
└── docs/
```

---

## 4. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS {
        bigint id PK
        string name
        string email UK
        string password
        string role
        boolean is_active
        timestamp email_verified_at
    }

    BUYERS {
        bigint id PK
        string name
        string company
        string phone
        string email
        text address
        string npwp
        boolean is_active
        timestamp deleted_at
    }

    SUPPLIERS {
        bigint id PK
        string name
        string type
        timestamp deleted_at
    }

    MATERIALS {
        bigint id PK
        string name
        string category
        string unit
        boolean is_active
        timestamp deleted_at
    }

    PRODUCTS {
        bigint id PK
        string name
        string category
        string unit
        boolean is_active
        timestamp deleted_at
    }

    PURCHASE_ORDERS {
        bigint id PK
        string po_number UK
        string po_sequence UK
        bigint buyer_id FK
        date order_date
        date delivery_date
        string status
        decimal total_amount
        string currency
        boolean is_ppn
        text note
        text revision_note
        bigint created_by FK
        bigint approved_by FK
        timestamp submitted_at
        timestamp approved_at
        string delivery_status
    }

    PURCHASE_ORDER_ITEMS {
        bigint id PK
        bigint purchase_order_id FK
        bigint product_id FK
        text description
        string style
        string size
        string color
        string tip_end
        decimal qty
        decimal qty_kg
        string unit
        decimal price_per_unit
        decimal total_price
    }

    PURCHASE_ORDER_MATERIALS {
        bigint id PK
        bigint purchase_order_id FK
        bigint purchase_order_item_id FK
        bigint material_id FK
        string color
        decimal qty_needed
        string unit
    }

    DOCUMENTS {
        bigint id PK
        bigint purchase_order_id FK
        string type
        string document_number UK
        string status
        json content
    }

    DYEING_ORDERS {
        bigint id PK
        bigint parent_id FK
        string dyeing_number UK
        bigint supplier_id FK
        bigint purchase_order_id FK
        bigint reject_receipt_item_id FK
        date sent_date
        string status
        text note
        bigint created_by FK
    }

    DYEING_ORDER_ITEMS {
        bigint id PK
        bigint dyeing_order_id FK
        bigint material_id FK
        string original_color
        string target_color
        string target_style
        decimal qty_sent
        string unit
    }

    DYEING_RECEIPTS {
        bigint id PK
        bigint dyeing_order_id FK
        date received_date
        text note
        bigint created_by FK
    }

    DYEING_RECEIPT_ITEMS {
        bigint id PK
        bigint dyeing_receipt_id FK
        bigint dyeing_order_item_id FK
        decimal qty_received
        decimal qty_loss
        decimal qty_rejected
    }

    MATERIAL_RECEIPTS {
        bigint id PK
        string receipt_number
        string received_type
        bigint supplier_id FK
        bigint material_id FK
        string color
        string style
        decimal qty
        string unit
        date receipt_date
        text note
        bigint created_by FK
    }

    MATERIAL_STOCKS {
        bigint id PK
        bigint material_id FK
        string color
        string style
        decimal qty
        string unit
    }

    STOCK_MOVEMENTS {
        bigint id PK
        bigint material_id FK
        string color
        string style
        string movement_type
        decimal qty
        string unit
        decimal stock_before
        decimal stock_after
        string reference_type
        bigint reference_id
        text description
        bigint created_by FK
    }

    PRODUCTIONS {
        bigint id PK
        bigint purchase_order_item_id FK
        string spk_number
        decimal target_qty
        decimal target_qty_kg
        string route_type
        string status
    }

    PRODUCTION_STEPS {
        bigint id PK
        bigint production_id FK
        string step_name
        int step_order
        string status
        decimal input_qty
        decimal output_qty
        decimal loss_qty
        string unit
        string loss_reason
        text notes
        bigint processed_by FK
        timestamp processed_at
    }

    DELIVERY_ORDERS {
        bigint id PK
        bigint purchase_order_id FK
        string do_number UK
        date delivery_date
        string driver_name
        string license_plate
        string package_qty
        text note
        string created_by
        string status
        text revision_note
    }

    DELIVERY_ORDER_ITEMS {
        bigint id PK
        bigint delivery_order_id FK
        bigint purchase_order_item_id FK
        decimal delivered_qty
    }

    ACTIVITY_LOGS {
        bigint id PK
        bigint user_id FK
        string user_name
        string action
        string model_type
        bigint model_id
        text description
        json old_values
        json new_values
        string ip_address
        string user_agent
    }

    %% Relationships
    BUYERS ||--o{ PURCHASE_ORDERS : "has many"
    USERS ||--o{ PURCHASE_ORDERS : "creates"
    USERS ||--o{ PURCHASE_ORDERS : "approves"
    PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_ITEMS : "has many"
    PURCHASE_ORDERS ||--o{ PURCHASE_ORDER_MATERIALS : "has many"
    PURCHASE_ORDERS ||--o{ DOCUMENTS : "has many"
    PURCHASE_ORDERS ||--o{ DYEING_ORDERS : "has many"
    PURCHASE_ORDERS ||--o{ DELIVERY_ORDERS : "has many"
    PURCHASE_ORDER_ITEMS ||--o{ PURCHASE_ORDER_MATERIALS : "has many"
    PURCHASE_ORDER_ITEMS ||--o{ DELIVERY_ORDER_ITEMS : "has many"
    PURCHASE_ORDER_ITEMS ||--|| PRODUCTIONS : "has one"
    PRODUCTS ||--o{ PURCHASE_ORDER_ITEMS : "belongs to"
    MATERIALS ||--o{ PURCHASE_ORDER_MATERIALS : "belongs to"
    MATERIALS ||--o{ DYEING_ORDER_ITEMS : "belongs to"
    MATERIALS ||--o{ MATERIAL_RECEIPTS : "belongs to"
    MATERIALS ||--o{ MATERIAL_STOCKS : "belongs to"
    MATERIALS ||--o{ STOCK_MOVEMENTS : "belongs to"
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
    USERS ||--o{ PRODUCTION_STEPS : "processed by"
    USERS ||--o{ ACTIVITY_LOGS : "logged by"
```

---

## 5. Deskripsi Model & Relasi

### 5.1 Core Business Models

#### `User`
- **Fillable:** `name`, `email`, `password`, `role`, `is_active`
- **Role values:** `super_admin`, `admin_gudang`, `admin_po`, `atasan`, `produksi`
- **Traits:** `HasFactory`, `Notifiable`
- **Cast:** `password` → hashed, `email_verified_at` → datetime

#### `Buyer`
- **Fillable:** `name`, `company`, `phone`, `email`, `address`, `npwp`, `is_active`
- **Traits:** `SoftDeletes`
- **Relasi:** `hasMany(PurchaseOrder)`

#### `Supplier`
- **Fillable:** `name`, `type`
- **Traits:** `SoftDeletes`
- **Relasi:** Digunakan oleh `DyeingOrder` dan `MaterialReceipt`

#### `Material`
- **Fillable:** `name`, `category`, `unit`, `is_active`
- **Traits:** `SoftDeletes`
- **Relasi:** Digunakan di seluruh domain gudang dan celup

#### `Product`
- **Fillable:** `name`, `category`, `unit`, `is_active`
- **Traits:** `SoftDeletes`
- **Relasi:** `belongsTo` dari `PurchaseOrderItem`

---

### 5.2 Purchase Order Domain

#### `PurchaseOrder`
- **Status values:** `submitted` → `revision` / `approved` → `completed`
- **Delivery status:** `pending` → `partial` → `completed`
- **Key relations:**
  - `belongsTo(Buyer)` — `withTrashed()`
  - `belongsTo(User, 'created_by')` — creator
  - `belongsTo(User, 'approved_by')` — approver
  - `hasMany(PurchaseOrderItem)`
  - `hasMany(PurchaseOrderMaterial)`
  - `hasMany(Document)`
  - `hasMany(DyeingOrder)`
  - `hasMany(DeliveryOrder)`
- **Business Methods:**
  - `isEditable(?User)` — true jika `submitted`/`revision` atau super_admin
  - `isDeletable(?User)` — true jika `submitted` atau super_admin

#### `PurchaseOrderItem`
- **Fillable:** `purchase_order_id`, `product_id`, `description`, `style`, `size`, `color`, `tip_end`, `qty`, `qty_kg`, `unit`, `price_per_unit`, `total_price`
- **Key relations:**
  - `belongsTo(Product)` — `withTrashed()`
  - `hasMany(PurchaseOrderMaterial)`
  - `hasMany(DeliveryOrderItem)`
  - `hasOne(Production)`

#### `PurchaseOrderMaterial`
- **Fillable:** `purchase_order_id`, `purchase_order_item_id`, `material_id`, `color`, `qty_needed`, `unit`

#### `Document`
- **Type values:** `sc` (Sales Contract), `spk` (Surat Perintah Kerja), `pi` (Proforma Invoice)
- **Status values:** `draft` → `submitted` → `locked`
- **Content:** JSON (generated by `DocumentService`)

---

### 5.3 Dyeing Domain

#### `DyeingOrder`
- **Status values:** `sent` → `completed`
- **Numbering:** `PFT-YYMMXXX` (normal), `PFT-YYMMXXX-R` (reject/retur)
- **Self-referencing:** `parent_id` → flat 1-level hierarchy untuk retur
- **Key relations:**
  - `belongsTo(DyeingOrder, 'parent_id')` — parent (untuk retur)
  - `hasMany(DyeingOrder, 'parent_id')` — sub-orders
  - `belongsTo(Supplier)` — `withTrashed()`
  - `belongsTo(PurchaseOrder)`
  - `belongsTo(DyeingReceiptItem, 'reject_receipt_item_id')`
  - `hasMany(DyeingOrderItem)`
  - `hasMany(DyeingReceipt)`

#### `DyeingOrderItem`
- **Fillable:** `dyeing_order_id`, `material_id`, `original_color`, `target_color`, `target_style`, `qty_sent`, `unit`

#### `DyeingReceipt`
- **Fillable:** `dyeing_order_id`, `received_date`, `note`, `created_by`
- **Supports partial receipt** (beberapa kali terima per satu order)

#### `DyeingReceiptItem`
- **Fillable:** `dyeing_receipt_id`, `dyeing_order_item_id`, `qty_received`, `qty_loss`, `qty_rejected`
- **Key relation:** `hasMany(DyeingOrder, 'reject_receipt_item_id')` — trigger reprocess

---

### 5.4 Warehouse Domain

#### `MaterialReceipt`
- **Received type values:** `raw_white`, `stock_celup`
- **Fillable:** `receipt_number`, `received_type`, `supplier_id`, `material_id`, `color`, `style`, `qty`, `unit`, `receipt_date`, `note`, `created_by`

#### `MaterialStock`
- **Composite unique:** `material_id` + `color` + `style`
- **Static helpers:**
  - `uniqueColors()` — distinct warna untuk autocomplete
  - `uniqueStyles()` — distinct style untuk autocomplete
  - `stockMap()` — grouped stock data untuk frontend

#### `StockMovement`
- **Movement types:** `receipt`, `dyeing_out`, `dyeing_in`, `adjustment`, `loss`
- **Polymorphic reference:** `reference_type` + `reference_id`
- **Audit trail:** `stock_before`, `stock_after`, `description`

---

### 5.5 Production Domain

#### `Production`
- **Status values:** `pending` → `in_progress` → `completed`
- **Route types:** `Standard Route`, `Tipped Route`
- **Business Method:**
  - `generateRouteSteps()` — auto-generate tahapan produksi berdasarkan nama produk
    - **Tipped Route** (drawcord/tip/plastik/besi): Spinning → Rajut/Mesin → Potong (Tip End) → Packing → Kirim
    - **Standard Route** (elastic/webbing/herringbone): Spinning → Rajut/Mesin → Packing → Kirim

#### `ProductionStep`
- **Step names:** `Spinning`, `Rajut/Mesin`, `Potong (Tip End)`, `Packing`, `Kirim`
- **Status values:** `pending` → `in_progress` → `completed`
- **Auto-calculation (on save):**
  - `loss_qty` = `input_qty` - `output_qty`
  - Auto status transition: `pending` → `in_progress` (when input_qty filled), `in_progress` → `completed` (when output_qty filled)

---

### 5.6 Delivery Domain

#### `DeliveryOrder`
- **Numbering:** `SJ-PGA-{po_sequence}` (pertama), `SJ-PGA-{po_sequence}-A/B/C` (berikutnya)
- **Status values:** `pending_approval` → `needs_revision` / `approved` → `sedang_dikirim` → `selesai`
- **Fillable:** `purchase_order_id`, `do_number`, `delivery_date`, `driver_name`, `license_plate`, `package_qty`, `note`, `created_by`, `status`, `revision_note`

#### `DeliveryOrderItem`
- **Fillable:** `delivery_order_id`, `purchase_order_item_id`, `delivered_qty`
- **Qty constraint:** `delivered_qty` ≤ packed output dari `ProductionStep(Packing)` - total already delivered

---

### 5.7 Supporting Models

#### `ActivityLog`
- **Auto-captures:** `user_id`, `user_name`, `ip_address`, `user_agent`
- **Polymorphic:** `model_type` + `model_id` untuk link ke entitas apapun
- **Static helper:** `ActivityLog::log(action, description, modelType?, modelId?, oldValues?, newValues?)`

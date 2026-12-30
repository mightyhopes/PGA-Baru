# Dokumentasi API & Modul — Sistem ERP PT PGA
## Part 3: Route Map, Controller Reference & Service Layer

---

## 1. Route Map Lengkap

### 1.1 Public Routes

| Method | URI | Name | Controller | Keterangan |
|---|---|---|---|---|
| GET | `/` | — | Redirect | Redirect ke `/login` |

---

### 1.2 Dashboard

| Method | URI | Name | Controller | Middleware |
|---|---|---|---|---|
| GET | `/dashboard` | `dashboard` | `DashboardController@index` | `auth`, `verified` |

> [!NOTE]
> Dashboard bersifat **portal**. User dengan role `admin_gudang` otomatis redirect ke `warehouse.dashboard`, role `admin_po` redirect ke `po.orders.index`.

---

### 1.3 Profile & Notification

| Method | URI | Name | Controller | Middleware |
|---|---|---|---|---|
| GET | `/profile` | `profile.edit` | `ProfileController@edit` | `auth` |
| PATCH | `/profile` | `profile.update` | `ProfileController@update` | `auth` |
| POST | `/notifications/{id}/mark-as-read` | `notifications.markAsRead` | `NotificationController@markAsRead` | `auth` |
| POST | `/notifications/mark-all-as-read` | `notifications.markAllAsRead` | `NotificationController@markAllAsRead` | `auth` |

---

### 1.4 User Management

**Middleware:** `auth`, `verified`, `role:super_admin`

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/users` | `users.index` | `UserController@index` |
| GET | `/users/create` | `users.create` | `UserController@create` |
| POST | `/users` | `users.store` | `UserController@store` |
| GET | `/users/{user}` | `users.show` | `UserController@show` |
| GET | `/users/{user}/edit` | `users.edit` | `UserController@edit` |
| PUT/PATCH | `/users/{user}` | `users.update` | `UserController@update` |
| DELETE | `/users/{user}` | `users.destroy` | `UserController@destroy` |

---

### 1.5 Warehouse Module

**Base middleware:** `auth`, `verified`, `role:super_admin,admin_gudang,atasan`  
**Prefix:** `/warehouse`

#### Dashboard & Views

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/warehouse/dashboard` | `warehouse.dashboard` | `WarehouseDashboardController@index` |
| GET | `/warehouse/operations` | `warehouse.operations` | Inertia render |
| GET | `/warehouse/stocks` | `warehouse.stocks.index` | `MaterialStockController@index` |
| GET | `/warehouse/stock-movements` | `warehouse.stock-movements.index` | `StockMovementController@index` |
| GET | `/warehouse/spk` | `warehouse.spk.index` | `SpkController@index` |

#### Material Receipts (Bahan Masuk)

| Method | URI | Name | Controller | Role Restriction |
|---|---|---|---|---|
| GET | `/warehouse/material-receipts` | `warehouse.material-receipts.index` | `MaterialReceiptController@index` | All warehouse |
| GET | `/warehouse/material-receipts/create` | `warehouse.material-receipts.create` | `MaterialReceiptController@create` | All warehouse |
| POST | `/warehouse/material-receipts` | `warehouse.material-receipts.store` | `MaterialReceiptController@store` | All warehouse |
| GET | `/warehouse/material-receipts/{id}/edit` | `warehouse.material-receipts.edit` | `MaterialReceiptController@edit` | **super_admin only** |
| PUT | `/warehouse/material-receipts/{id}` | `warehouse.material-receipts.update` | `MaterialReceiptController@update` | **super_admin only** |
| DELETE | `/warehouse/material-receipts/{id}` | `warehouse.material-receipts.destroy` | `MaterialReceiptController@destroy` | **super_admin only** |

#### Dyeing Receipts (Terima Celupan)

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/warehouse/dyeing-orders/receive` | `warehouse.dyeing-orders.receive.index` | `DyeingReceiptController@index` |
| GET | `/warehouse/dyeing-orders/{id}/receive` | `warehouse.dyeing-orders.receive.create` | `DyeingReceiptController@create` |
| POST | `/warehouse/dyeing-orders/{id}/receive` | `warehouse.dyeing-orders.receive` | `DyeingReceiptController@store` |

#### Master Data Gudang

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/warehouse/suppliers` | `warehouse.suppliers.index` | `SupplierController@index` |
| POST | `/warehouse/suppliers` | `warehouse.suppliers.store` | `SupplierController@store` |
| PUT | `/warehouse/suppliers/{id}` | `warehouse.suppliers.update` | `SupplierController@update` |
| DELETE | `/warehouse/suppliers/{id}` | `warehouse.suppliers.destroy` | `SupplierController@destroy` |
| GET | `/warehouse/materials` | `warehouse.materials.index` | `MaterialController@index` |
| POST | `/warehouse/materials` | `warehouse.materials.store` | `MaterialController@store` |
| PUT | `/warehouse/materials/{id}` | `warehouse.materials.update` | `MaterialController@update` |
| DELETE | `/warehouse/materials/{id}` | `warehouse.materials.destroy` | `MaterialController@destroy` |

---

### 1.6 Purchase Order Module

**Base middleware:** `auth`, `verified`, `role:super_admin,admin_po,atasan`  
**Prefix:** `/purchase-orders`

#### PO CRUD

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/purchase-orders/orders` | `po.orders.index` | `PurchaseOrderController@index` |
| GET | `/purchase-orders/orders/create` | `po.orders.create` | `PurchaseOrderController@create` |
| POST | `/purchase-orders/orders` | `po.orders.store` | `PurchaseOrderController@store` |
| GET | `/purchase-orders/orders/{order}` | `po.orders.show` | `PurchaseOrderController@show` |
| GET | `/purchase-orders/orders/{order}/edit` | `po.orders.edit` | `PurchaseOrderController@edit` |
| PUT | `/purchase-orders/orders/{order}` | `po.orders.update` | `PurchaseOrderController@update` |
| DELETE | `/purchase-orders/orders/{order}` | `po.orders.destroy` | `PurchaseOrderController@destroy` |
| POST | `/purchase-orders/orders/{order}/complete` | `po.orders.complete` | `PurchaseOrderController@markCompleted` |

> [!NOTE]
> Route `po.orders.show` punya middleware terpisah yang membolehkan akses dari **semua role** termasuk `admin_gudang` dan `produksi` (read-only).

#### Dyeing Orders (PO Celupan)

| Method | URI | Name | Controller | Access |
|---|---|---|---|---|
| GET | `/purchase-orders/dyeing-orders` | `po.dyeing-orders.index` | `DyeingOrderController@index` | All + gudang, produksi |
| GET | `/purchase-orders/dyeing-orders/{id}` | `po.dyeing-orders.show` | `DyeingOrderController@show` | All + gudang, produksi |
| GET | `/purchase-orders/dyeing-orders/create` | `po.dyeing-orders.create` | `DyeingOrderController@create` | PO admin only |
| POST | `/purchase-orders/dyeing-orders` | `po.dyeing-orders.store` | `DyeingOrderController@store` | PO admin only |
| GET | `/purchase-orders/dyeing-orders/{id}/edit` | `po.dyeing-orders.edit` | `DyeingOrderController@edit` | PO admin only |
| PUT | `/purchase-orders/dyeing-orders/{id}` | `po.dyeing-orders.update` | `DyeingOrderController@update` | PO admin only |
| DELETE | `/purchase-orders/dyeing-orders/{id}` | `po.dyeing-orders.destroy` | `DyeingOrderController@destroy` | PO admin only |

#### Delivery Orders (Surat Jalan)

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/purchase-orders/delivery-orders` | `po.delivery-orders.index` | `DeliveryOrderController@index` |
| GET | `/purchase-orders/orders/{po}/delivery-orders/create` | `po.delivery-orders.create` | `DeliveryOrderController@create` |
| POST | `/purchase-orders/orders/{po}/delivery-orders` | `po.delivery-orders.store` | `DeliveryOrderController@store` |
| GET | `/purchase-orders/delivery-orders/{do}` | `po.delivery-orders.show` | `DeliveryOrderController@show` |
| GET | `/purchase-orders/delivery-orders/{do}/edit` | `po.delivery-orders.edit` | `DeliveryOrderController@edit` |
| PUT | `/purchase-orders/delivery-orders/{do}` | `po.delivery-orders.update` | `DeliveryOrderController@update` |
| DELETE | `/purchase-orders/delivery-orders/{do}` | `po.delivery-orders.destroy` | `DeliveryOrderController@destroy` |
| GET | `/purchase-orders/delivery-orders/{do}/print` | `po.delivery-orders.print` | `DeliveryOrderController@print` |
| POST | `/purchase-orders/delivery-orders/{do}/approve` | `po.delivery-orders.approve` | `DeliveryOrderController@approve` |
| POST | `/purchase-orders/delivery-orders/{do}/reject` | `po.delivery-orders.reject` | `DeliveryOrderController@reject` |
| POST | `/purchase-orders/delivery-orders/{do}/dispatch` | `po.delivery-orders.dispatch` | `DeliveryOrderController@dispatchOrder` |
| POST | `/purchase-orders/delivery-orders/{do}/complete` | `po.delivery-orders.complete` | `DeliveryOrderController@completeOrder` |
| POST | `/purchase-orders/delivery-orders/{do}/force-status` | `po.delivery-orders.force-status` | `DeliveryOrderController@forceStatus` |

---

### 1.7 Approval Module

**Middleware:** `auth`, `verified`, `role:super_admin,atasan`  
**Prefix:** `/approvals`

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/approvals` | `approvals.index` | `ApprovalController@index` |
| GET | `/approvals/{order}` | `approvals.show` | `ApprovalController@show` |
| POST | `/approvals/{order}/approve` | `approvals.approve` | `ApprovalController@approve` |
| POST | `/approvals/{order}/reject` | `approvals.reject` | `ApprovalController@reject` |

---

### 1.8 Master Data (Buyer & Product)

**Middleware:** `auth`, `verified`, `role:super_admin,admin_po`

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/buyers` | `buyers.index` | `BuyerController@index` |
| POST | `/buyers` | `buyers.store` | `BuyerController@store` |
| PUT | `/buyers/{buyer}` | `buyers.update` | `BuyerController@update` |
| DELETE | `/buyers/{buyer}` | `buyers.destroy` | `BuyerController@destroy` |
| GET | `/products` | `products.index` | `ProductController@index` |
| POST | `/products` | `products.store` | `ProductController@store` |
| PUT | `/products/{product}` | `products.update` | `ProductController@update` |
| DELETE | `/products/{product}` | `products.destroy` | `ProductController@destroy` |

---

### 1.9 Production Module

**Middleware:** `auth`, `verified`, `role:super_admin,atasan,produksi`  
**Prefix:** `/production`

| Method | URI | Name | Controller |
|---|---|---|---|
| GET | `/production/dashboard` | `production.dashboard` | `ProductionController@dashboard` |
| GET | `/production` | `production.index` | `ProductionController@index` |
| GET | `/production/{production}` | `production.show` | `ProductionController@show` |
| POST | `/production/{production}/start` | `production.start` | `ProductionController@start` |
| POST | `/production/{production}/steps/{step}` | `production.steps.update` | `ProductionStepController@update` |
| POST | `/production/{production}/steps/{step}/rollback` | `production.steps.rollback` | `ProductionStepController@rollback` |

---

## 2. Controller Reference

### 2.1 DashboardController

```
Portal utama. Melakukan redirect otomatis berdasarkan role:
- admin_gudang → warehouse.dashboard
- admin_po → po.orders.index
- atasan/super_admin → Dashboard.jsx (portal lengkap)
```

### 2.2 PurchaseOrderController

| Method | Fungsi | Validasi Penting |
|---|---|---|
| `index` | Daftar PO + filter status & search | — |
| `create` | Form PO baru + load master data | — |
| `store` | Create PO + generate dokumen | PO number unique, buyer exists, date valid, min 1 item |
| `show` | Detail PO + dokumen + items | Read-only, multi-role access |
| `edit` | Form edit PO | `isEditable()` check |
| `update` | Update PO + regenerate dokumen | Date validation terhadap receipt & dyeing existing |
| `destroy` | Hapus PO + cascade dokumen, materials, items | `isDeletable()` check |
| `markCompleted` | Tandai PO selesai | Status harus `approved`/`in_production` |

### 2.3 DeliveryOrderController

| Method | Fungsi | Aturan |
|---|---|---|
| `index` | Daftar PO siap kirim + daftar SJ + arsip | Filter by Packing completed |
| `create` | Form SJ baru + remaining qty | Hitung sisa dari packed - delivered |
| `store` | Simpan SJ baru | Qty ≤ remaining, auto generate DO number |
| `show` | Detail SJ | — |
| `edit` | Edit SJ yang ditolak | Status harus `needs_revision` (kecuali super_admin) |
| `update` | Update SJ | Status kembali ke `pending_approval` |
| `destroy` | Hapus SJ | Status harus `pending_approval` (kecuali super_admin) |
| `print` | Cetak SJ | Status harus `approved`/`sedang_dikirim`/`selesai` |
| `approve` | ACC SJ | Admin PO |
| `reject` | Tolak SJ + catatan | Admin PO |
| `dispatchOrder` | Tandai sedang dikirim | — |
| `completeOrder` | Tandai selesai + update PO delivery_status | — |
| `forceStatus` | Override status | **Super Admin only** |

### 2.4 ProductionController

| Method | Fungsi |
|---|---|
| `dashboard` | Stats: active, completed today, steps summary, recent issues, active SPKs |
| `index` | Daftar produksi + filter status & search |
| `show` | Detail produksi + steps + delivery orders |
| `start` | Mulai produksi: status → in_progress, step 1 → in_progress |

### 2.5 MaterialReceiptController

| Method | Fungsi | Stock Impact |
|---|---|---|
| `store` | Simpan bahan masuk (multi-item) | `addStock()` per item |
| `update` | Edit bahan masuk | Smart diff: adjust vs revert+add |
| `destroy` | Hapus bahan masuk | `reduceStock()` per item |

---

## 3. Service Layer

### 3.1 PurchaseOrderService

```php
class PurchaseOrderService
{
    // Generate nomor urut internal: YYMMXXX (unique, collision-safe)
    generatePoSequence(): string
    
    // Buat PO baru dengan items + materials dalam transaction
    // Auto-send notification ke atasan
    createOrder(array $data, array $items, int $userId): PurchaseOrder
    
    // Update PO yang editable
    // Cascade update receipt_number jika po_number berubah
    // Re-send notification ke atasan
    updateOrder(PurchaseOrder $po, array $data, array $items): PurchaseOrder
    
    // Sync items + materials, auto-create Product jika belum ada
    private syncItems(PurchaseOrder $po, array $items): float
}
```

**Collision Safety:** `generatePoSequence()` mengecek keunikan di tabel `purchase_orders` DAN `documents` (SC number) untuk mencegah duplikat.

---

### 3.2 DyeingService

```php
class DyeingService
{
    // Generate PFT-YYMMXXX (with lockForUpdate)
    generateDyeingNumber(): string
    
    // Generate nomor retur: base-R, base-R2, dst.
    generateReturnNumber(string $parentDyeingNumber): string
    
    // Buat order celup:
    // - Jika reject: set parent_id, increment qty_rejected
    // - reduceStock() per item (warna asal)
    createDyeingOrder(array $data): DyeingOrder
    
    // Terima hasil celup:
    // - Validasi qty ≤ sisa
    // - addStock() per item (warna tujuan)  
    // - Auto-complete jika semua item fully received
    receiveDyeingResult(DyeingOrder $order, array $data): DyeingReceipt
}
```

> [!IMPORTANT]
> **Race Condition Prevention:** `generateDyeingNumber()` dan `generateReturnNumber()` menggunakan `lockForUpdate()` untuk mencegah duplikat nomor saat concurrent requests.

---

### 3.3 StockService

```php
class StockService
{
    // Tambah stok: firstOrCreate stock record, increment qty
    // Catat StockMovement dengan stock_before/after
    addStock(
        int $materialId, ?string $color, float $qty,
        string $unit, string $movementType,
        ?string $referenceType, ?int $referenceId,
        ?string $description, ?int $userId, ?string $style
    ): void
    
    // Kurangi stok: lockForUpdate, validate qty cukup
    // Catat StockMovement dengan stock_before/after
    reduceStock(
        int $materialId, ?string $color, float $qty,
        string $unit, string $movementType,
        ?string $referenceType, ?int $referenceId,
        ?string $description, ?int $userId, ?string $style
    ): void
}
```

**Movement Types & Sumber:**

| Type | Sumber | Arah |
|---|---|---|
| `receipt` | `MaterialReceiptController::store` | ⬆️ Tambah |
| `dyeing_out` | `DyeingService::createDyeingOrder` | ⬇️ Kurang |
| `dyeing_in` | `DyeingService::receiveDyeingResult` | ⬆️ Tambah |
| `adjustment` | `MaterialReceiptController::update/destroy` | ⬆️/⬇️ |
| `loss` | — (reserved) | ⬇️ Kurang |

---

### 3.4 ApprovalService

```php
class ApprovalService
{
    // Approve PO:
    // 1. Status → approved, lock documents
    // 2. Auto-generate Production per item
    // 3. Auto-generate ProductionSteps per production
    // 4. Kirim notifikasi ke gudang, produksi, admin_po
    // 5. Log ke ActivityLog
    approve(PurchaseOrder $po, int $approverId): void
    
    // Reject PO:
    // 1. Status → revision, simpan revision_note
    // 2. Documents → draft
    // 3. Log ke ActivityLog
    reject(PurchaseOrder $po, string $revisionNote, int $approverId): void
}
```

---

### 3.5 DocumentService

```php
class DocumentService
{
    // Generate 3 dokumen sekaligus (upsert):
    // SC-{po_sequence}, SPK-{po_sequence}, PI-{po_sequence}
    generateDocuments(PurchaseOrder $po): void
    
    // Build JSON content untuk Sales Contract
    // Includes: buyer info, items, subtotal, PPN, grand_total
    private buildScContent(PurchaseOrder $po): array
    
    // Build JSON content untuk SPK
    // Includes: items + material requirements + qty_kg
    private buildSpkContent(PurchaseOrder $po): array
    
    // Build JSON content untuk Proforma Invoice
    // Includes: buyer info, items, pricing, PPN calc
    private buildPiContent(PurchaseOrder $po): array
}
```

---

## 4. Middleware Reference

### 4.1 RoleMiddleware

**Registered as:** `role`  
**Usage:** `role:super_admin,admin_po,atasan`

```
Validasi: user->role harus termasuk dalam daftar role yang diizinkan.
Jika tidak cocok: abort(403)
```

### 4.2 SecurityHeaders

Menambahkan HTTP security headers pada setiap response:
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `X-XSS-Protection: 1; mode=block`
- Content Security Policy headers
- Dan lainnya

### 4.3 SingleSessionEnforcer

Memastikan satu user hanya bisa memiliki satu session aktif. Login baru akan menggantikan session lama.

### 4.4 HandleInertiaRequests

Middleware bawaan Inertia.js untuk:
- Sharing data global ke semua komponen React (auth user, flash messages, notifications)
- Managing asset versioning

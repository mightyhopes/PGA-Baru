# Dokumentasi Business Flow — Sistem ERP PT PGA
## Part 2: Alur Bisnis & Proses

---

## 1. Overview Siklus Bisnis

Sistem ERP PT PGA mengelola siklus manufaktur tekstil secara end-to-end. Berikut adalah ringkasan alur utama:

```mermaid
flowchart LR
    A["📋 Terima PO\nDari Customer"] --> B["📄 Generate\nDokumen SC/SPK/PI"]
    B --> C["✅ Approval\nAtasan"]
    C --> D["🏭 Produksi\nOtomatis Generate"]
    C --> E["📦 Gudang\nTerima Bahan Baku"]
    E --> F["🎨 Kirim\nCelup"]
    F --> G["📥 Terima\nHasil Celup"]
    G --> D
    D --> H["🚚 Surat Jalan\nPengiriman"]
    H --> I["✅ Selesai"]

    style A fill:#4F46E5,color:#fff
    style C fill:#10B981,color:#fff
    style D fill:#F59E0B,color:#fff
    style H fill:#EF4444,color:#fff
    style I fill:#059669,color:#fff
```

---

## 2. Purchase Order Lifecycle

### 2.1 Alur PO Lengkap

```mermaid
flowchart TD
    START(["Admin PO Login"]) --> CREATE["Buat PO Baru"]
    CREATE --> INPUT["Input Data PO:
    • Nomor PO Customer
    • Buyer (dari Master Data)
    • Tanggal Order & Delivery
    • Currency (IDR/USD)
    • PPN (Ya/Tidak)
    • Detail Item Produk
    • Kebutuhan Material"]
    
    INPUT --> VALIDATE{"Validasi Data"}
    VALIDATE -->|Gagal| ERROR["Tampilkan Error\nKembali ke Form"]
    ERROR --> INPUT
    
    VALIDATE -->|Berhasil| SAVE["Simpan PO
    Status: SUBMITTED
    Generate po_sequence: YYMMXXX"]
    
    SAVE --> GENDOC["Auto-Generate Dokumen:
    • SC-{po_sequence} (Sales Contract)
    • SPK-{po_sequence} (Surat Perintah Kerja)
    • PI-{po_sequence} (Proforma Invoice)"]
    
    GENDOC --> NOTIF_ATASAN["📩 Kirim Notifikasi
    ke Semua Atasan"]
    
    NOTIF_ATASAN --> APPROVAL{"Atasan Review"}
    
    APPROVAL -->|Setujui| APPROVED["Status: APPROVED
    • Lock semua dokumen
    • Auto-generate Production entries
    • Auto-generate ProductionSteps
    • Notifikasi ke Gudang, Produksi, Admin PO"]
    
    APPROVAL -->|Tolak| REJECTED["Status: REVISION
    • Dokumen kembali ke draft
    • Catatan revisi disimpan
    • Activity log dicatat"]
    
    REJECTED --> EDIT["Admin PO Edit PO
    • Perbaiki data sesuai catatan
    • Re-submit"]
    EDIT --> SAVE
    
    APPROVED --> PRODUCTION["Mulai Produksi"]
    APPROVED --> COMPLETE{"Semua Selesai?"}
    COMPLETE -->|Ya| DONE["Status: COMPLETED"]

    style START fill:#6366F1,color:#fff
    style APPROVED fill:#10B981,color:#fff
    style REJECTED fill:#EF4444,color:#fff
    style DONE fill:#059669,color:#fff
```

### 2.2 Detail Status PO

| Status | Deskripsi | Transisi Ke | Siapa Yang Trigger |
|---|---|---|---|
| `submitted` | PO baru dibuat, menunggu ACC | `approved`, `revision` | Admin PO (otomatis saat submit) |
| `revision` | Ditolak oleh atasan, butuh perbaikan | `submitted` (re-submit) | Atasan (reject) |
| `approved` | Disetujui, produksi di-generate | `completed` | Atasan (approve) |
| `completed` | Semua proses selesai | — | Admin PO (manual mark) |

### 2.3 Aturan Bisnis PO

> [!IMPORTANT]
> **Nomor PO adalah nomor dari pelanggan (customer)**, bukan nomor internal. Nomor internal menggunakan `po_sequence` (format `YYMMXXX`, misal: `2606001`).

- **Editable:** PO hanya bisa diedit saat status `submitted` atau `revision` (kecuali Super Admin)
- **Deletable:** PO hanya bisa dihapus saat status `submitted` (kecuali Super Admin)
- **PO Number Unique:** Satu nomor PO customer hanya bisa dipakai sekali
- **Date Validation:** Tanggal order tidak boleh lebih lambat dari tanggal penerimaan bahan atau tanggal kirim celup yang sudah tercatat
- **Auto Product:** Jika nama produk belum ada di Master Data, otomatis dibuat baru

### 2.4 Penomoran Dokumen

```
PO Customer   : MJL-2026-001 (dari buyer)
PO Sequence   : 2606001 (internal, auto-generated)
Sales Contract: SC-2606001
SPK           : SPK-2606001
Proforma Inv  : PI-2606001
```

### 2.5 Perhitungan PPN

| Kondisi | Kalkulasi |
|---|---|
| PPN = true | Subtotal × 11% = PPN. Grand Total = Subtotal + PPN |
| PPN = false | PPN = 0. Grand Total = Subtotal |
| Currency USD + PPN | PPN 11% dihitung dari USD, bukan dikonversi ke IDR |

---

## 3. Warehouse — Penerimaan Bahan (Material Receipt)

### 3.1 Alur Penerimaan Bahan

```mermaid
flowchart TD
    START(["Admin Gudang Login"]) --> TYPE{"Jenis Penerimaan?"}
    
    TYPE -->|Raw White| RAW["Penerimaan Raw White
    • Nomor Receipt (bebas)
    • Supplier
    • Material (dari Master)
    • Warna: RAW WHITE (dikunci)
    • Style: - (dikunci)
    • Qty (kg)
    • Tanggal"]
    
    TYPE -->|Stock Celup| CELUP["Penerimaan Stock Celup
    • Nomor PO (pilih dari PO aktif)
    • Supplier
    • Material (dari Master)
    • Warna (autocomplete)
    • Style (autocomplete)
    • Qty (kg)
    • Tanggal"]
    
    CELUP --> VALIDASI_PO{"PO aktif\ndan tanggal valid?"}
    VALIDASI_PO -->|Tidak| FAIL["Error: PO tidak valid\natau tanggal terlalu awal"]
    VALIDASI_PO -->|Ya| SAVE
    
    RAW --> SAVE["Simpan MaterialReceipt"]
    
    SAVE --> STOCK["StockService::addStock()
    • Cari/buat MaterialStock
    • Tambah qty
    • Catat StockMovement
      - type: receipt
      - stock_before → stock_after"]
    
    STOCK --> DONE["✅ Stok Bertambah
    Muncul di Dashboard Gudang"]

    style START fill:#6366F1,color:#fff
    style DONE fill:#10B981,color:#fff
    style FAIL fill:#EF4444,color:#fff
```

### 3.2 Edit & Hapus Bahan Masuk

> [!WARNING]
> **Hanya Super Admin** yang bisa mengedit atau menghapus data bahan masuk. Perubahan akan otomatis menyesuaikan stok.

| Aksi | Dampak Stok |
|---|---|
| **Edit qty naik** | `addStock()` selisih qty |
| **Edit qty turun** | `reduceStock()` selisih qty |
| **Edit bahan/warna berubah** | `reduceStock()` lama, `addStock()` baru |
| **Hapus** | `reduceStock()` semua qty |

### 3.3 Tipe Stok di Gudang

| Tipe | Warna | Style | Keterangan |
|---|---|---|---|
| Raw White (Bahan Mentah) | `RAW WHITE` | `-` | Benang mentah sebelum dicelup |
| Stock Celup (Sudah Diwarnai) | Nama warna (misal: `BLACK`, `46215`) | Nama style | Hasil celupan yang sudah diterima kembali |

---

## 4. Dyeing Management (Pencelupan)

### 4.1 Alur Pengiriman Celup

```mermaid
flowchart TD
    START(["Admin PO Login"]) --> CREATE["Buat Dyeing Order
    • Pilih PO (yang sudah approved)
    • Pilih Supplier Pencelupan
    • Tanggal Kirim
    • Detail Item:
      - Material
      - Warna Asal (original_color)
      - Warna Tujuan (target_color)
      - Style Tujuan (target_style)
      - Qty Kirim (kg)"]
    
    CREATE --> GENNUM["Generate Nomor:
    PFT-YYMMXXX
    (misal: PFT-2606001)"]
    
    GENNUM --> REDUCE["StockService::reduceStock()
    • Kurangi stok warna asal
    • Catat movement: dyeing_out"]
    
    REDUCE --> STATUS["Status: SENT
    Muncul di Daftar Celupan Aktif"]

    style START fill:#6366F1,color:#fff
    style STATUS fill:#F59E0B,color:#fff
```

### 4.2 Alur Penerimaan Hasil Celup

```mermaid
flowchart TD
    START(["Admin Gudang Login"]) --> SELECT["Pilih Dyeing Order
    (status: SENT)"]
    
    SELECT --> INPUT["Input Penerimaan:
    • Tanggal Terima
    • Per Item:
      - Qty Diterima
      - Qty Susut (loss)
    • Catatan"]
    
    INPUT --> VALIDATE{"Qty valid?
    received + loss ≤ sisa"}
    VALIDATE -->|Tidak| ERROR["Error: Melebihi sisa\nyang belum diterima"]
    VALIDATE -->|Ya| SAVE["Simpan DyeingReceipt"]
    
    SAVE --> STOCK["StockService::addStock()
    • Tambah stok warna tujuan
    • Style = target_style
    • Catat movement: dyeing_in"]
    
    STOCK --> CHECK{"Semua item\nfully received?"}
    CHECK -->|Belum| PARTIAL["Status tetap: SENT
    (Penerimaan parsial)"]
    CHECK -->|Sudah| COMPLETE["Status: COMPLETED"]

    style START fill:#6366F1,color:#fff
    style COMPLETE fill:#10B981,color:#fff
    style PARTIAL fill:#F59E0B,color:#fff
```

### 4.3 Mekanisme Reject & Retur

```mermaid
flowchart TD
    RECEIVE["Terima Hasil Celup
    qty_received = 148 kg"] --> INSPECT{"Inspeksi Kualitas"}
    
    INSPECT -->|OK| DONE["✅ Stok bertambah
    Warna tujuan"]
    
    INSPECT -->|Reject| REJECT["Buat Dyeing Order BARU
    (Retur ke Pencelupan)"]
    
    REJECT --> LINK["Referensi:
    • parent_id → ID order awal
    • reject_receipt_item_id → item yg reject
    • Nomor: PFT-YYMMXXX-R"]
    
    LINK --> REDUCE["Kurangi stok warna tujuan
    (yang baru saja diterima)"]
    
    REDUCE --> RESEND["Kirim ulang ke pencelupan
    Warna asal = warna tujuan sebelumnya"]
    
    RESEND --> RERECEIVE["Terima ulang hasil celup
    (Proses sama seperti penerimaan normal)"]
    
    RERECEIVE --> CHECK{"Reject lagi?"}
    CHECK -->|Ya| REJECT2["Nomor: PFT-YYMMXXX-R2"]
    CHECK -->|Tidak| FINAL["✅ Selesai"]

    style DONE fill:#10B981,color:#fff
    style REJECT fill:#EF4444,color:#fff
    style REJECT2 fill:#EF4444,color:#fff
    style FINAL fill:#059669,color:#fff
```

### 4.4 Aturan Bisnis Celup

> [!IMPORTANT]
> Setiap pergerakan material (keluar/masuk gudang) **selalu dicatat** dalam `StockMovement` dengan `stock_before` dan `stock_after` untuk audit trail penuh.

| Aturan | Detail |
|---|---|
| **Penomoran** | Format `PFT-YYMMXXX` dengan lock mekanisme (`lockForUpdate`) untuk mencegah duplikat |
| **Reject numbering** | Base number + `-R`, `-R2`, dst. (flat 1-level hierarchy) |
| **Partial receipt** | Bisa terima sebagian; order tetap `sent` sampai semua diterima |
| **Stock reduction** | Otomatis saat kirim celup (reduce stok warna asal) |
| **Stock addition** | Otomatis saat terima celup (add stok warna tujuan) |
| **Loss tracking** | `qty_loss` dicatat per receipt item untuk analisis penyusutan |
| **Qty validation** | `qty_received + qty_loss ≤ qty_sent - total_previously_received` |

---

## 5. Production Tracking

### 5.1 Auto-Generate dari Approval PO

Ketika PO di-approve oleh Atasan, sistem otomatis:
1. Membuat record `Production` untuk **setiap** `PurchaseOrderItem`
2. Generate `ProductionStep` sesuai jenis produk

### 5.2 Rute Produksi

```mermaid
flowchart LR
    subgraph route1["Standard Route (Elastic, Webbing, Herringbone)"]
        direction LR
        S1["1. Spinning"] --> S2["2. Rajut/Mesin"] --> S3["3. Packing"] --> S4["4. Kirim"]
    end
    
    subgraph route2["Tipped Route (Drawcord, Tip End)"]
        direction LR
        T1["1. Spinning"] --> T2["2. Rajut/Mesin"] --> T3["3. Potong\nTip End"] --> T4["4. Packing"] --> T5["5. Kirim"]
    end

    style route1 fill:#EFF6FF,stroke:#3B82F6
    style route2 fill:#FEF3C7,stroke:#F59E0B
```

**Deteksi otomatis:** Sistem menentukan rute berdasarkan nama produk:
- Mengandung `drawcord`, `tip`, `plastik`, atau `besi` → **Tipped Route**
- Lainnya → **Standard Route**

### 5.3 Alur Progress Produksi

```mermaid
flowchart TD
    START(["Produksi Login"]) --> LIST["Daftar SPK Aktif
    (status: pending / in_progress)"]
    
    LIST --> SELECT["Pilih SPK"]
    
    SELECT --> MULAI["Klik 'Mulai Produksi'
    • Status Production: in_progress
    • Step 1 (Spinning): in_progress
    • Input qty = target_qty_kg"]
    
    MULAI --> STEP["Proses Step Saat Ini"]
    
    STEP --> FILL["Isi Output:
    • output_qty (hasil)
    • loss_reason (opsional)
    • notes (opsional)"]
    
    FILL --> CALC["Auto-Calculate:
    loss_qty = input_qty - output_qty
    Status: completed"]
    
    CALC --> NEXT{"Ada step\nberikutnya?"}
    
    NEXT -->|Ya| NEXTSTEP["Step berikutnya:
    • status: in_progress
    • input_qty = output_qty step sebelumnya"]
    NEXTSTEP --> STEP
    
    NEXT -->|Tidak| FINISH["✅ Produksi Selesai
    Status: completed"]

    style START fill:#6366F1,color:#fff
    style FINISH fill:#10B981,color:#fff
```

### 5.4 Tracking per Step

| Field | Deskripsi |
|---|---|
| `input_qty` | Qty masuk ke step ini (= output_qty step sebelumnya, atau target_qty_kg untuk step 1) |
| `output_qty` | Qty hasil keluar dari step ini |
| `loss_qty` | Selisih input - output (auto-calc) |
| `loss_reason` | Alasan penyusutan (opsional) |
| `processed_by` | User yang memproses step ini |
| `processed_at` | Waktu selesai diproses |

### 5.5 Notifikasi Produksi

- **Saat produksi dimulai (Step 1 aktif):** Notifikasi ke `atasan` dan `admin_po`
- **Saat step selesai:** Notifikasi progress update ke stakeholder

---

## 6. Delivery Order (Surat Jalan)

### 6.1 Prasyarat Pembuatan Surat Jalan

> [!CAUTION]
> Surat Jalan **hanya bisa dibuat** jika step `Packing` sudah `completed` pada item produksi terkait. Qty kirim dibatasi oleh output Packing dikurangi qty yang sudah terkirim sebelumnya.

### 6.2 Alur Surat Jalan

```mermaid
flowchart TD
    START(["Admin Gudang Login"]) --> LIST["Daftar PO Siap Kirim
    (delivery_status: pending/partial
     + Packing completed)"]
    
    LIST --> SELECT["Pilih PO"]
    
    SELECT --> CREATE["Buat Surat Jalan:
    • Tanggal Kirim
    • Nama Driver
    • Plat Nomor
    • Jumlah Kemasan
    • Per item: qty yg akan dikirim
    • Catatan"]
    
    CREATE --> VALIDATE{"qty ≤ sisa\nyang tersedia?"}
    VALIDATE -->|Tidak| ERROR["Error: Melebihi\nsisa qty Packing"]
    VALIDATE -->|Ya| SAVE["Simpan Delivery Order
    Nomor: SJ-PGA-{po_sequence}
    Status: PENDING_APPROVAL"]
    
    SAVE --> APPROVAL{"Admin PO Review"}
    
    APPROVAL -->|Setujui| APPROVED["Status: APPROVED
    ✅ Bisa dicetak"]
    
    APPROVAL -->|Tolak| REVISION["Status: NEEDS_REVISION
    + Catatan revisi"]
    REVISION --> EDIT["Gudang edit & submit ulang"]
    EDIT --> APPROVAL
    
    APPROVED --> PRINT["🖨️ Cetak Surat Jalan"]
    
    APPROVED --> DISPATCH["Klik 'Kirim'
    Status: SEDANG_DIKIRIM"]
    
    DISPATCH --> COMPLETE["Klik 'Selesai'
    Status: SELESAI"]
    
    COMPLETE --> UPDATE_PO["Update PO delivery_status:
    • partial (sebagian terkirim)
    • completed (semua terkirim)"]

    style START fill:#6366F1,color:#fff
    style APPROVED fill:#10B981,color:#fff
    style REVISION fill:#EF4444,color:#fff
    style COMPLETE fill:#059669,color:#fff
```

### 6.3 Status Surat Jalan

| Status | Deskripsi | Aksi Berikutnya |
|---|---|---|
| `pending_approval` | Menunggu ACC Admin PO | Approve / Reject |
| `needs_revision` | Dikembalikan untuk revisi | Edit → Re-submit |
| `approved` | Disetujui, siap kirim | Dispatch / Print |
| `sedang_dikirim` | Dalam perjalanan | Complete |
| `selesai` | Sudah sampai tujuan | — |

### 6.4 Penomoran Surat Jalan

```
Pengiriman ke-1: SJ-PGA-2606001
Pengiriman ke-2: SJ-PGA-2606001-A
Pengiriman ke-3: SJ-PGA-2606001-B
...dan seterusnya
```

### 6.5 Delivery Status pada PO

| PO Delivery Status | Kondisi |
|---|---|
| `pending` | Belum ada pengiriman sama sekali |
| `partial` | Ada sebagian yang sudah terkirim |
| `completed` | Semua qty Packing sudah terkirim (semua DO status `selesai`) |

---

## 7. End-to-End Order Fulfillment

```mermaid
flowchart TD
    A["📋 Customer kirim PO\n(Nomor PO: MJL-2026-001)"] 
    --> B["Admin PO input ke sistem\nGenerate SC, SPK, PI"]
    
    B --> C["Atasan review & approve\n→ Production auto-generated"]
    
    C --> D1["📦 Gudang terima bahan baku\n(Raw White → masuk stok)"]
    C --> D2["🏭 Tim Produksi lihat SPK\n(Status: Pending)"]
    
    D1 --> E["Admin PO kirim celup\n(PFT-2606001)"]
    
    E --> F["Gudang terima hasil celup\n(Stok warna tujuan bertambah)"]
    
    F --> G{"Hasil celup OK?"}
    G -->|Reject| H["Retur celup ulang\n(PFT-2606001-R)"]
    H --> F
    
    G -->|OK| I["Produksi dimulai\n(Spinning → Rajut → Packing)"]
    
    I --> J["Packing selesai\n(Output qty tercatat)"]
    
    J --> K["Gudang buat Surat Jalan\n(SJ-PGA-2606001)"]
    
    K --> L["Admin PO approve SJ"]
    
    L --> M["Cetak & kirim barang"]
    
    M --> N["Barang sampai → SJ Selesai"]
    
    N --> O["PO Completed ✅"]

    style A fill:#4F46E5,color:#fff
    style C fill:#10B981,color:#fff
    style I fill:#F59E0B,color:#fff
    style O fill:#059669,color:#fff
```

---

## 8. Notification Flow

### 8.1 Daftar Notifikasi Otomatis

| Event | Trigger | Penerima | Notifikasi |
|---|---|---|---|
| PO baru di-submit | `PurchaseOrderService::createOrder()` | Semua user role `atasan` | `NewPoSubmittedNotification` |
| PO di-revisi/re-submit | `PurchaseOrderService::updateOrder()` | Semua user role `atasan` | `NewPoSubmittedNotification` |
| PO di-approve | `ApprovalService::approve()` | `admin_gudang`, `produksi`, `admin_po`, creator PO | `SpkApprovedNotification` |
| Produksi dimulai (Step 1) | `ProductionController::start()` | `atasan`, `admin_po` | `ProductionProgressUpdatedNotification` |

### 8.2 Cara Kerja Notifikasi

- Menggunakan **Laravel Notification** bawaan
- Disimpan di tabel `notifications` (database channel)
- User bisa **mark as read** (satu per satu atau semua sekaligus)
- Muncul sebagai badge/counter di UI header

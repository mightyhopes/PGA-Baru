# CONTEXT DOKUMEN: Diskusi Sistem ERP Manajemen Produksi Tekstil

## METADATA

```
Sumber        : Transkripsi audio 20260611_170548.aac
Tanggal       : 11 Juni 2026
Bahasa        : Indonesia + Sunda (campur/mixed code)
Peserta       : Bibi (user/stakeholder utama), tim developer/admin sistem
Topik utama   : Review & feedback sistem ERP internal perusahaan tekstil (rajut + celup)
```

---

## PANDUAN BAHASA (Untuk Agent)

Percakapan menggunakan **campuran Bahasa Indonesia dan Bahasa Sunda**. Berikut padanan kata yang sering muncul:

| Kata/Frasa Sunda / Informal | Arti / Padanan Indonesia |
|-----------------------------|--------------------------|
| ieu / ieuna                 | ini / yang ini           |
| eta / etana                 | itu / yang itu           |
| teh                         | (partikel penegas, ~"itu") |
| mah                         | (partikel topik, ~"sih/memang") |
| heeh / heem                 | iya / betul              |
| acan / encan                | belum                    |
| bener teu / bener te        | betul tidak? / betul kan?|
| kumaha                      | bagaimana                |
| naon                        | apa                      |
| dikunci                     | dikunci = field otomatis, tidak bisa diedit manual |
| sinkron                     | sinkronisasi data antar modul |
| rijekt / rijek              | reject (barang dikembalikan) |
| diraturkeun                 | diretur / dikembalikan   |
| nyelup / celupan            | proses dyeing (pewarnaan benang) |
| rajut                       | proses knitting          |
| rawmate / rawmaterial       | bahan baku mentah        |
| bikin SO / SPK / PI         | membuat dokumen Sales Order / Surat Perintah Kerja / Proforma Invoice |
| ACC / di-ACC                | disetujui / approval     |
| KB / Kawasan Berikat        | Free Trade Zone (bebas PPN) |

---

## ENTITAS & AKTOR DALAM SISTEM

| Aktor / Entitas     | Peran                                                          |
|---------------------|----------------------------------------------------------------|
| Bibi                | Stakeholder utama, pengguna sistem, pemberi feedback           |
| Admin PO            | Menginput dan mengirim PO ke vendor (celupan)                  |
| Atasan / Super Admin| Melakukan approval SO, SPK, dan dokumen lainnya                |
| Gudang              | Menerima notifikasi SPK, menginput keluar-masuk stok           |
| Vendor Celupan      | Pihak eksternal yang melakukan proses dyeing                   |
| Customer / Buyer    | Mengirimkan PO ke perusahaan                                   |
| PT (berbagai nama)  | Klien/customer: contoh PT Hansai, PT Litek, PT MCA, dll.      |

---

## KEPUTUSAN & KESEPAKATAN PER TOPIK

---

### TOPIK 1 — Master Data Klien (Client Master Data)

**Konteks:**
Saat ini input PO dilakukan manual per PT. Bibi meminta sistem agar ada master data klien sehingga pengguna cukup memilih nama PT dari dropdown.

**Keputusan:**
- Tambahkan master data PT/klien ke dalam database
- Field yang wajib ada: nama PT, alamat, nomor telepon, contact person (CP), NPWP
- Saat PT dipilih dari dropdown → field-field di atas otomatis terisi (auto-populate)
- Master data bisa diinput oleh siapa saja yang punya akun (termasuk Bibi)
- Sistem mendukung **3 user** aktif

**Status saat ini:** Master data sudah ada tapi belum lengkap — perlu ditambahkan field alamat, NPWP, CP, dan nomor telepon.

---

### TOPIK 2 — Alur Produksi & Warna Material

**Konteks:**
Perusahaan memiliki tiga alur produksi yang berbeda. Field warna berpotensi membingungkan jika tidak dibedakan antara warna produk akhir dan warna bahan baku.

**Tiga Alur Produksi:**

```
Alur A: Raw material → Produksi / Rajut langsung (tanpa celup)
Alur B: Raw material → Rajut → Celup
Alur C: Raw material → Celup → Rajut
```

**Keputusan:**
- Field **"warna product"** = warna hasil akhir produk
- Field **"warna material / raw material"** = warna benang yang digunakan
- Warna tidak perlu diinput ulang di tiap tahap — cukup **dikunci/sinkron** otomatis dari input sebelumnya
- Jika bahan beli dalam kondisi sudah diwarnai (beli celupan) → dikunci ke raw material

---

### TOPIK 3 — Hierarki & Alur Dokumen

**Konteks:**
Ada kebingungan penamaan dan urutan dokumen dalam sistem.

**Alur Dokumen yang Disepakati:**

```
[Customer] → PO (Purchase Order dari buyer)
                ↓
          [Admin] input ke sistem → Sales Order (SO)
          SO = input internal, TIDAK jadi surat fisik
                ↓
     ┌──────────┬──────────┬──────────┐
  Sales Kontrak   SPK        PI / Invoice
  (jadi surat)  (jadi surat) (jadi surat)
```

**Keputusan:**
- PO = dokumen dari customer, nomornya **tetap menggunakan nomor PO customer** (tidak diubah ke nomor internal)
- SO = hanya sebagai wadah input data; tidak perlu dicetak
- SPK harus **di-ACC atasan** dulu sebelum diteruskan ke gudang
- Gudang mendapat **notifikasi** ketika SPK sudah disetujui
- Sistem notifikasi belum ada sekarang, akan dibangun kemudian

---

### TOPIK 4 — Pajak (PPN) & Mata Uang

**Konteks:**
Ada pelanggan yang dikenakan PPN dan ada yang tidak (kawasan berikat). Ada juga yang transaksi dalam IDR dan USD.

**Mata Uang:**
- Pilihan: **IDR** atau **USD**
- **Tidak ada konversi otomatis** antar keduanya — dipilih saat input PO
- PPN tetap dihitung dari nilai nominal mata uang yang digunakan (IDR maupun USD)

**PPN:**
- Checkbox PPN ditambahkan **per PO** (bukan per produk)
- ✅ PPN aktif → nominal PPN (11%) muncul di dokumen
- ☐ Non-PPN → PPN tidak ditampilkan (untuk pelanggan di Kawasan Berikat / KB)
- Checkbox ini diisi saat tahap input PO / Sales Order

---

### TOPIK 5 — Approval & Status PO di Daftar

**Konteks:**
Ada pertanyaan apakah semua PO muncul di daftar Bibi atau hanya yang sudah disetujui.

**Keputusan:**
- Daftar PO di sisi Bibi (admin) → **semua status muncul** (termasuk yang masih revisi, menunggu, atau ditolak)
- Daftar PO di sisi gudang → hanya yang **sudah di-ACC** yang relevan
- Nomor PO customer **wajib tercatat dan tampil** di sistem agar bisa ditelusuri saat buyer menanyakan statusnya
- PO ke vendor celupan dikirim oleh **admin PO**, bukan oleh gudang

**Alur Approval:**

```
Input PO → Submit → Menunggu ACC Atasan
                        ↓              ↓
                     Setujui        Tolak → ada catatan alasan
                        ↓              ↓
                  Lanjut proses    Kembali ke admin → Edit → Kirim ulang
```

---

### TOPIK 6 — Mekanisme Retur / Reject Celupan

**Konteks:**
Jika hasil celupan dari vendor tidak sesuai (warna jelek/reject), barang harus dikembalikan dan diproses ulang. Pertanyaannya: bagaimana sistem mencatat ini tanpa merusak data stok?

**Alur Retur yang Disepakati:**

```
Terima hasil celupan
        ↓
Cek kualitas warna
        ↓
  [Reject?]
     YES → Klik "Reject" di sistem
              ↓
         Stok masuk ke gudang dulu (tercatat sebagai penerimaan)
              ↓
         Stok keluar dari gudang (tercatat sebagai pengiriman retur)
              ↓
         Kirim kembali ke vendor celupan (PO retur, nomor sama + sufiks)
```

**Penomoran PO Retur:**
- Nomor PO **tidak boleh sama persis** (primary key database unik)
- Solusi: tambahkan **sufiks** di belakang nomor PO
  - Revisi pertama: `NOPO-R`
  - Revisi kedua: `NOPO-RR`
  - dst.
- Primary key database = identitas unik record, seperti KTP — tidak boleh duplikat

**Catatan stok saat reject:**
- Penyusutan tetap tercatat
- Stok warna raw white berkurang → masuk sebagai stok warna baru (hasil celup) → keluar lagi saat retur
- Semua pergerakan stok tercatat masuk-keluar secara berurutan

---

## FITUR YANG MASIH PERLU DIBANGUN / DITINDAKLANJUTI

| No | Fitur / Kebutuhan                                      | Status        |
|----|--------------------------------------------------------|---------------|
| 1  | Lengkapi master data PT (alamat, NPWP, CP, telp)      | Perlu update  |
| 2  | Auto-populate data PT saat dipilih dari dropdown       | Perlu bangun  |
| 3  | Checkbox PPN per PO                                    | Perlu bangun  |
| 4  | Pilihan mata uang IDR / USD per PO                     | Perlu bangun  |
| 5  | Sinkron/kunci field warna antar tahap produksi         | Perlu bangun  |
| 6  | Notifikasi SPK ke gudang setelah di-ACC                | Belum ada     |
| 7  | Mekanisme reject celupan + alur stok otomatis          | Perlu bangun  |
| 8  | Penomoran PO retur dengan sufiks (-R, -RR, dst.)       | Perlu bangun  |
| 9  | Semua status PO tampil di daftar admin                 | Perlu verifikasi |
| 10 | Format cetak: Sales Kontrak, SPK, PI sudah jadi surat | Sebagian ada  |

---

## CATATAN PENTING UNTUK AGENT

1. **Jangan bingung soal bahasa** — percakapan asli campur Indonesia-Sunda, dokumen ini sudah diterjemahkan ke Indonesia standar.
2. **"Bibi"** adalah stakeholder utama, bukan nama jabatan. Semua keputusan final mengacu pada persetujuan Bibi dan atasan.
3. **Istilah "dikunci"** dalam konteks ini berarti field diisi otomatis oleh sistem dan tidak bisa diedit manual oleh pengguna.
4. **Proses celup** adalah inti bisnis — alur produksi, stok, dan retur semuanya berputar di sini.
5. **Nomor PO customer harus selalu disimpan** — jangan dikonversi atau diganti nomor internal, karena customer akan menanyakannya kembali.
6. **Database primary key** tidak boleh duplikat — solusi reject menggunakan sufiks, bukan membuat record baru dengan nomor sama.

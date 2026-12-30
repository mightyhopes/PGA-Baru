# PT Perfect Garment Accessories - Internal ERP System

## Company Overview & Business Context

PT Perfect Garment Accessories (PGA) is an Indonesian manufacturing company specializing in **garment accessories** (not clothing/apparel). The company produces materials that support the garment industry, such as:
- Drawcords (Tali)
- Tapes (Pita)
- Elastic Bands (Karet Elastis)
- Herringbones

**Important Distinction:** PGA processes raw materials (like yarn/benang or raw elastic) into finished accessory products. They do not sew shirts or jackets. Therefore, "Materials" in the system refer to yarn/dye/raw materials, and "Products" refer to the finished accessories (Drawcords, Tapes, etc.) sold in Yards (YDS) or Pieces (pcs).

---

## The System: Enterprise Resource Planning (ERP)

The system being developed in this repository is an **Internal ERP / Core Business Management System**. It is a secure, role-based, back-office portal used by PGA employees to manage warehouse operations, production, and sales orders.

### Target Users & Roles
1. **Super Admin**: Has full access to all modules and configurations.
2. **Admin Gudang (Warehouse)**: Manages incoming materials, stock mutasi, and dyeing processes.
3. **Admin PO (Sales/Purchasing)**: Manages customer orders, creates Purchase Orders, and generates documents.
4. **Atasan (Director/Manager)**: Reviews, approves, or rejects Purchase Orders and controls the flow of production.

---

## Core Modules

### 1. Warehouse Management (WSM)
Handles the flow of raw materials in and out of the factory.
- **Material Stocks**: Tracks the current balance of materials based on `material_id` and `color`.
- **Stock Movements**: The ledger (mutasi) that records every single addition or deduction of stock.
- **Material Receipts**: Records materials arriving from external suppliers.
  - *Scenario A (Raw White)*: Receiving raw, undyed yarn.
  - *Scenario B (Beli Jadi)*: Receiving pre-dyed yarn/materials.
- **Dyeing Orders & Receipts**: The external dyeing process (Maklon). PGA sends Raw White materials to a partner dyeing factory (Dyeing Order) and receives the colored materials back (Dyeing Receipt), accounting for weight loss (penyusutan).

### 2. Purchase Order Management (POM)
Handles customer orders (Sales).
- **Master Data**: Manages Buyers (Customers) and Products (Finished Accessories).
- **Purchase Orders (PO)**: 
  - Standardized numbering: `PFT-YYMMXXX` (resets annually).
  - Contains multiple order items (e.g., Drawcord Navy Blue).
  - Integrates a **Bill of Materials (BOM)**: Each ordered item specifies the raw materials (e.g., Navy Blue yarn) and quantities needed to produce it.
- **Document Generation**: Automatically generates critical business documents based on the PO data:
  - `SC` (Sales Contract)
  - `SPK` (Surat Perintah Kerja / Production Instruction)
  - `PI` (Proforma Invoice)

### 3. Approval System
Controls the validity and progression of orders.
- Admin PO submits a Draft PO.
- The system prevents editing once submitted.
- **Atasan** reviews the PO.
  - *Reject*: Sends the PO back to `revision` status with a revision note.
  - *Approve*: Locks the PO, changes status to `approved`, and officially "locks" the generated SC, SPK, and PI documents, making them ready for production.

---

## Design System & UX
- **Theme**: Industrial Premium (Clean, professional, high-trust).
- **Color Palette**: 
  - Primary: Indigo & Violet (for core actions)
  - Success: Emerald (for approvals)
  - Warning/Error: Rose & Amber (for rejections/drafts)
- **Icons**: SVG / Heroicons (No emojis).
- **Layout**: Modern dashboards with Bento-style grids, clear typography (Inter/Roboto), and subtle micro-animations for interactivity.

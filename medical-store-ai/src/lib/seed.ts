import { v4 as uuidv4 } from 'uuid';

import { db } from './database';

export function seedDemoData(): void {
  const storeCount = db.getFirstSync('SELECT COUNT(*) as count FROM stores') as { count: number };
  if (storeCount.count > 0) {
    return;
  }

  const storeId = uuidv4();
  const now = new Date().toISOString();

  db.runSync(
    `INSERT INTO stores (id, name, owner_name, phone, address, created_at) VALUES (?, ?, ?, ?, ?, ?)`,
    [storeId, 'MediStore AI', 'Dr. Sunil Rao', '+91 98765 43210', '12 MG Road, Bengaluru', now],
  );

  db.runSync(
    `INSERT INTO users (id, store_id, name, role, username, password_hash, pin, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), storeId, 'Owner', 'owner', 'owner', 'demo-hash', '1234', now],
  );

  const customerOneId = uuidv4();
  const customerTwoId = uuidv4();

  db.runSync(
    `INSERT INTO customers (id, store_id, name, phone, address, email, total_purchases, outstanding_balance, communication_consent, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [customerOneId, storeId, 'Asha Verma', '+91 99887 11223', 'Koramangala, Bengaluru', 'asha@example.com', 4800, 250, 1, now],
  );

  db.runSync(
    `INSERT INTO customers (id, store_id, name, phone, address, email, total_purchases, outstanding_balance, communication_consent, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [customerTwoId, storeId, 'Rohan Kulkarni', '+91 97654 88991', 'Whitefield, Bengaluru', 'rohan@example.com', 3200, 0, 1, now],
  );

  const supplierOneId = uuidv4();
  const supplierTwoId = uuidv4();
  db.runSync(
    `INSERT INTO suppliers (id, store_id, name, phone, email, address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [supplierOneId, storeId, 'Bharat Med Supply', '+91 81234 56789', 'bharat@meds.com', 'Bengaluru', now],
  );
  db.runSync(
    `INSERT INTO suppliers (id, store_id, name, phone, email, address, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [supplierTwoId, storeId, 'Medico Plus', '+91 87654 21345', 'medico@plus.com', 'Hyderabad', now],
  );

  const medicineOneId = uuidv4();
  const medicineTwoId = uuidv4();
  const medicineThreeId = uuidv4();

  db.runSync(
    `INSERT INTO medicines (id, store_id, name, brand, generic_name, strength, company, category, barcode, mrp, selling_price, purchase_price, gst, prescription_required, quantity, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [medicineOneId, storeId, 'Paracetamol 650', 'Cipla', 'Paracetamol', '650 mg', 'Cipla', 'Fever', '8901234567890', 30, 34, 22, 5, 0, 120, now],
  );

  db.runSync(
    `INSERT INTO medicines (id, store_id, name, brand, generic_name, strength, company, category, barcode, mrp, selling_price, purchase_price, gst, prescription_required, quantity, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [medicineTwoId, storeId, 'Amoxicillin 500', 'Sun Pharma', 'Amoxicillin', '500 mg', 'Sun Pharma', 'Antibiotic', '8909876543210', 180, 205, 130, 12, 1, 42, now],
  );

  db.runSync(
    `INSERT INTO medicines (id, store_id, name, brand, generic_name, strength, company, category, barcode, mrp, selling_price, purchase_price, gst, prescription_required, quantity, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [medicineThreeId, storeId, 'Vitamin D3', 'Abbott', 'Cholecalciferol', '60K', 'Abbott', 'Supplement', '8907654321987', 240, 270, 180, 5, 0, 18, now],
  );

  const batchOneId = uuidv4();
  const batchTwoId = uuidv4();

  db.runSync(
    `INSERT INTO medicine_batches (id, store_id, medicine_id, batch_number, manufacturing_date, expiry_date, purchase_quantity, available_quantity, purchase_rate, selling_rate, supplier)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [batchOneId, storeId, medicineOneId, 'PAR-2025A', '2025-01-12', '2027-01-12', 150, 120, 20, 34, 'Bharat Med Supply'],
  );

  db.runSync(
    `INSERT INTO medicine_batches (id, store_id, medicine_id, batch_number, manufacturing_date, expiry_date, purchase_quantity, available_quantity, purchase_rate, selling_rate, supplier)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [batchTwoId, storeId, medicineTwoId, 'AMX-2025J', '2025-02-04', '2026-12-31', 60, 42, 118, 205, 'Medico Plus'],
  );

  const purchaseId = uuidv4();
  db.runSync(
    `INSERT INTO purchases (id, store_id, supplier_id, supplier_name, invoice_number, total, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [purchaseId, storeId, supplierOneId, 'Bharat Med Supply', 'INV-1122', 4200, 'pending', now],
  );

  db.runSync(
    `INSERT INTO purchase_items (id, purchase_id, medicine_id, medicine_name, quantity, rate, total)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), purchaseId, medicineOneId, 'Paracetamol 650', 120, 22, 2640],
  );

  const saleId = uuidv4();
  db.runSync(
    `INSERT INTO sales (id, store_id, customer_id, customer_name, total, paid, balance, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [saleId, storeId, customerOneId, 'Asha Verma', 1586, 1336, 250, now],
  );

  db.runSync(
    `INSERT INTO sale_items (id, sale_id, medicine_id, medicine_name, quantity, rate, total)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), saleId, medicineOneId, 'Paracetamol 650', 4, 34, 136],
  );

  db.runSync(
    `INSERT INTO sale_items (id, sale_id, medicine_id, medicine_name, quantity, rate, total)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), saleId, medicineTwoId, 'Amoxicillin 500', 7, 205, 1435],
  );

  db.runSync(
    `INSERT INTO payments (id, store_id, sale_id, customer_id, amount, mode, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), storeId, saleId, customerOneId, 1336, 'UPI', now],
  );

  db.runSync(
    `INSERT INTO prescriptions (id, store_id, customer_id, customer_name, image_uri, status, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), storeId, customerTwoId, 'Rohan Kulkarni', 'prescription-demo.png', 'pending', 'Review antibiotic course and dosage.', now],
  );

  db.runSync(
    `INSERT INTO message_history (id, store_id, customer_id, customer_name, channel, content, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), storeId, customerOneId, 'Asha Verma', 'sms', 'Thank you for shopping at MediStore AI.', 'sent', now],
  );

  db.runSync(
    `INSERT INTO sync_queue (id, store_id, entity_type, entity_id, operation, payload, created_at, sync_status, retry_count)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [uuidv4(), storeId, 'customers', customerOneId, 'create', '{"source":"local"}', now, 'pending', 0],
  );
}

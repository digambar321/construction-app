import * as SQLite from 'expo-sqlite';

import { Customer, Medicine, PurchaseRecord, SaleRecord, StoreRecord } from '../types';

export const db = SQLite.openDatabaseSync('medistore_ai.db');

export function initializeDatabase(): void {
  db.execSync(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS stores (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      owner_name TEXT NOT NULL,
      phone TEXT,
      address TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      username TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      pin TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS staff (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL,
      phone TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      address TEXT,
      email TEXT,
      dob TEXT,
      notes TEXT,
      total_purchases REAL DEFAULT 0,
      outstanding_balance REAL DEFAULT 0,
      communication_consent INTEGER DEFAULT 1,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS medicines (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      name TEXT NOT NULL,
      brand TEXT,
      generic_name TEXT,
      strength TEXT,
      company TEXT,
      category TEXT,
      barcode TEXT,
      mrp REAL,
      selling_price REAL,
      purchase_price REAL,
      gst REAL DEFAULT 0,
      prescription_required INTEGER DEFAULT 0,
      quantity INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS medicine_batches (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      medicine_id TEXT NOT NULL,
      batch_number TEXT,
      manufacturing_date TEXT,
      expiry_date TEXT,
      purchase_quantity INTEGER DEFAULT 0,
      available_quantity INTEGER DEFAULT 0,
      purchase_rate REAL,
      selling_rate REAL,
      supplier TEXT
    );

    CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      name TEXT NOT NULL,
      phone TEXT,
      email TEXT,
      address TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS purchases (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      supplier_id TEXT,
      supplier_name TEXT,
      invoice_number TEXT,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS purchase_items (
      id TEXT PRIMARY KEY,
      purchase_id TEXT NOT NULL,
      medicine_id TEXT NOT NULL,
      medicine_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      rate REAL NOT NULL,
      total REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sales (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT,
      total REAL NOT NULL,
      paid REAL NOT NULL,
      balance REAL NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sale_items (
      id TEXT PRIMARY KEY,
      sale_id TEXT NOT NULL,
      medicine_id TEXT NOT NULL,
      medicine_name TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      rate REAL NOT NULL,
      total REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      sale_id TEXT,
      customer_id TEXT,
      amount REAL NOT NULL,
      mode TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS prescriptions (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT,
      image_uri TEXT,
      status TEXT DEFAULT 'pending',
      notes TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS stock_movements (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      medicine_id TEXT NOT NULL,
      direction TEXT NOT NULL,
      quantity INTEGER NOT NULL,
      reference TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reminders (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      customer_id TEXT,
      type TEXT NOT NULL,
      message TEXT NOT NULL,
      due_date TEXT,
      sent INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS message_history (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      customer_id TEXT,
      customer_name TEXT,
      channel TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT DEFAULT 'draft',
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sync_queue (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      operation TEXT NOT NULL,
      payload TEXT,
      created_at TEXT NOT NULL,
      sync_status TEXT DEFAULT 'pending',
      retry_count INTEGER DEFAULT 0,
      last_error TEXT
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      store_id TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT,
      entity_id TEXT,
      details TEXT,
      created_at TEXT NOT NULL
    );
  `);
}

export function getStore(): StoreRecord | null {
  return db.getFirstSync('SELECT * FROM stores ORDER BY created_at DESC LIMIT 1') as StoreRecord | null;
}

export function getAllCustomers(): Customer[] {
  const rows = db.getAllSync('SELECT * FROM customers ORDER BY created_at DESC') as any[];
  return rows.map((customer) => ({
    id: customer.id,
    storeId: customer.store_id,
    name: customer.name,
    phone: customer.phone,
    address: customer.address,
    email: customer.email,
    dob: customer.dob,
    notes: customer.notes,
    totalPurchases: Number(customer.total_purchases ?? 0),
    outstandingBalance: Number(customer.outstanding_balance ?? 0),
    communicationConsent: Boolean(customer.communication_consent ?? true),
    createdAt: customer.created_at,
  })) as Customer[];
}

export function getAllMedicines(): Medicine[] {
  const rows = db.getAllSync('SELECT * FROM medicines ORDER BY name ASC') as Medicine[];
  return rows;
}

export function getSales(): SaleRecord[] {
  const rows = db.getAllSync('SELECT * FROM sales ORDER BY created_at DESC LIMIT 10') as SaleRecord[];
  return rows;
}

export function getPurchaseHistory(): PurchaseRecord[] {
  const rows = db.getAllSync('SELECT * FROM purchases ORDER BY created_at DESC LIMIT 10') as PurchaseRecord[];
  return rows;
}

export function getDashboardMetrics() {
  const patientCount = db.getFirstSync('SELECT COUNT(*) as count FROM customers') as { count: number };
  const medicineCount = db.getFirstSync('SELECT COUNT(*) as count FROM medicines') as { count: number };
  const totalSales = db.getFirstSync('SELECT COALESCE(SUM(total), 0) as total FROM sales') as { total: number };
  const pendingBalance = db.getFirstSync('SELECT COALESCE(SUM(outstanding_balance), 0) as total FROM customers') as { total: number };
  const lowStockCount = db.getFirstSync('SELECT COUNT(*) as count FROM medicines WHERE quantity < 25') as { count: number };

  return {
    totalCustomers: patientCount.count,
    totalMedicines: medicineCount.count,
    totalSales: Number(totalSales.total),
    pendingBalance: Number(pendingBalance.total),
    lowStockCount: lowStockCount.count,
  };
}

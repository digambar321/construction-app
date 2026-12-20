import { v4 as uuidv4 } from 'uuid';

import { db } from '../lib/database';
import { Customer, Medicine, SaleRecord } from '../types';
import { BillingRepository, CustomerRepository, InventoryRepository, MedicineRepository, ReportsRepository } from './repositoryContracts';

export class SQLiteCustomerRepository implements CustomerRepository {
  async list(): Promise<Customer[]> {
    return (db.getAllSync('SELECT * FROM customers ORDER BY created_at DESC') as Customer[]) ?? [];
  }

  async create(customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer> {
    const id = uuidv4();
    const now = new Date().toISOString();
    db.runSync(
      `INSERT INTO customers (id, store_id, name, phone, address, email, dob, notes, total_purchases, outstanding_balance, communication_consent, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, customer.storeId, customer.name, customer.phone, customer.address, customer.email ?? null, customer.dob ?? null, customer.notes ?? null, customer.totalPurchases, customer.outstandingBalance, customer.communicationConsent ? 1 : 0, now],
    );

    return { ...customer, id, createdAt: now };
  }
}

export class SQLiteMedicineRepository implements MedicineRepository {
  async list(): Promise<Medicine[]> {
    return (db.getAllSync('SELECT * FROM medicines ORDER BY name ASC') as Medicine[]) ?? [];
  }

  async create(medicine: Omit<Medicine, 'id' | 'createdAt'>): Promise<Medicine> {
    const id = uuidv4();
    const now = new Date().toISOString();
    db.runSync(
      `INSERT INTO medicines (id, store_id, name, brand, generic_name, strength, company, category, barcode, mrp, selling_price, purchase_price, gst, prescription_required, quantity, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, medicine.storeId, medicine.name, medicine.brand, medicine.genericName, medicine.strength, medicine.company, medicine.category, medicine.barcode, medicine.mrp, medicine.sellingPrice, medicine.purchasePrice, medicine.gst, medicine.prescriptionRequired ? 1 : 0, medicine.quantity, now],
    );

    return { ...medicine, id, createdAt: now };
  }
}

export class SQLiteInventoryRepository implements InventoryRepository {
  async lowStock(): Promise<Medicine[]> {
    return (db.getAllSync('SELECT * FROM medicines WHERE quantity < 25 ORDER BY quantity ASC LIMIT 10') as Medicine[]) ?? [];
  }

  async expiringSoon(days: number): Promise<Medicine[]> {
    const rows = db.getAllSync(
      `SELECT m.*
       FROM medicines m
       INNER JOIN batches b ON b.medicine_id = m.id
       WHERE julianday(b.expiry_date) - julianday(date('now')) <= ?
       GROUP BY m.id
       ORDER BY b.expiry_date ASC`,
      [days],
    ) as Medicine[];

    return rows;
  }
}

export class SQLiteBillingRepository implements BillingRepository {
  async saveSale(sale: Omit<SaleRecord, 'id' | 'createdAt'>): Promise<SaleRecord> {
    const id = uuidv4();
    const now = new Date().toISOString();
    db.runSync(
      `INSERT INTO sales (id, store_id, customer_id, customer_name, total, paid, balance, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [id, 'default-store', sale.customerId, sale.customerName, sale.total, sale.paid, sale.balance, now],
    );

    return { ...sale, id, createdAt: now };
  }

  async listRecent(): Promise<SaleRecord[]> {
    return (db.getAllSync('SELECT * FROM sales ORDER BY created_at DESC LIMIT 10') as SaleRecord[]) ?? [];
  }
}

export class SQLiteReportsRepository implements ReportsRepository {
  async totalRevenue(): Promise<number> {
    const row = db.getFirstSync('SELECT COALESCE(SUM(total), 0) as value FROM sales') as { value: number };
    return Number(row.value);
  }

  async outstandingBalance(): Promise<number> {
    const row = db.getFirstSync('SELECT COALESCE(SUM(outstanding_balance), 0) as value FROM customers') as { value: number };
    return Number(row.value);
  }
}

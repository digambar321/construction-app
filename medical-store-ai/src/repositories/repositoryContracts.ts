import { Customer, Medicine, SaleRecord } from '../types';

export interface CustomerRepository {
  list(): Promise<Customer[]>;
  create(customer: Omit<Customer, 'id' | 'createdAt'>): Promise<Customer>;
}

export interface MedicineRepository {
  list(): Promise<Medicine[]>;
  create(medicine: Omit<Medicine, 'id' | 'createdAt'>): Promise<Medicine>;
}

export interface InventoryRepository {
  lowStock(): Promise<Medicine[]>;
  expiringSoon(days: number): Promise<Medicine[]>;
}

export interface BillingRepository {
  saveSale(sale: Omit<SaleRecord, 'id' | 'createdAt'>): Promise<SaleRecord>;
  listRecent(): Promise<SaleRecord[]>;
}

export interface ReportsRepository {
  totalRevenue(): Promise<number>;
  outstandingBalance(): Promise<number>;
}

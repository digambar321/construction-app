export type TabKey =
  | 'dashboard'
  | 'medicines'
  | 'inventory'
  | 'customers'
  | 'billing'
  | 'purchases'
  | 'prescriptions'
  | 'reports'
  | 'ai'
  | 'settings';

export type StoreRecord = {
  id: string;
  name: string;
  ownerName: string;
  phone: string;
  address: string;
  createdAt: string;
};

export type StaffUser = {
  id: string;
  storeId: string;
  name: string;
  role: 'owner' | 'manager' | 'staff';
  username: string;
  passwordHash: string;
  pin: string;
  createdAt: string;
};

export type Customer = {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  address: string;
  email?: string;
  dob?: string;
  notes?: string;
  totalPurchases: number;
  outstandingBalance: number;
  communicationConsent: boolean;
  createdAt: string;
};

export type Medicine = {
  id: string;
  storeId: string;
  name: string;
  brand: string;
  genericName: string;
  strength: string;
  company: string;
  category: string;
  barcode: string;
  mrp: number;
  sellingPrice: number;
  purchasePrice: number;
  gst: number;
  prescriptionRequired: boolean;
  quantity: number;
  createdAt: string;
};

export type Batch = {
  id: string;
  medicineId: string;
  batchNumber: string;
  manufacturingDate: string;
  expiryDate: string;
  purchaseQuantity: number;
  availableQuantity: number;
  purchaseRate: number;
  sellingRate: number;
  supplier: string;
};

export type Supplier = {
  id: string;
  storeId: string;
  name: string;
  phone: string;
  email?: string;
  address: string;
  createdAt: string;
};

export type PurchaseRecord = {
  id: string;
  storeId: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber: string;
  total: number;
  status: 'paid' | 'pending';
  createdAt: string;
};

export type SaleRecord = {
  id: string;
  storeId: string;
  customerId: string;
  customerName: string;
  total: number;
  paid: number;
  balance: number;
  createdAt: string;
};

export type PrescriptionRecord = {
  id: string;
  storeId: string;
  customerId: string;
  customerName: string;
  imageUri?: string;
  status: 'pending' | 'approved' | 'rejected';
  notes: string;
  createdAt: string;
};

export type MessageHistory = {
  id: string;
  storeId: string;
  customerId: string;
  customerName: string;
  channel: 'sms' | 'whatsapp';
  content: string;
  status: 'draft' | 'sent' | 'failed';
  createdAt: string;
};

export type InvoiceLine = {
  quantity: number;
  mrp: number;
  discount: number;
  gst: number;
};

export type SyncQueueItem = {
  id: string;
  entityType: string;
  entityId: string;
  operation: string;
  payload: string;
  createdAt: string;
  syncStatus: 'pending' | 'synced' | 'failed';
  retryCount: number;
  lastError?: string;
};

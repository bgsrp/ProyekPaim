export interface Drug {
  id: string;
  name: string;
  code: string;
  category: string;
  stock: number;
  reorderPoint: number;
  minStock: number;
  maxStock: number;
  supplier: string;
  leadTimeDays: number;
  expiryDate: string;
  historicalData: string;
  averageDailyUsage: number;
  purchasePrice: number;
  unit: string;
}

export interface Transaction {
    id: string;
    drugId: string;
    date: string; // ISO 8601
    type: 'incoming' | 'outgoing';
    quantity: number;
    batchNumber: string;
    expiryDate: string; // ISO 8601
    supplierId?: string;
}

export interface TransactionWithDrugName extends Transaction {
    drugName: string;
    supplier: string;
}

export interface UserProfile {
    uid: string;
    email: string;
    role: 'admin' | 'manager' | 'staff';
    createdAt: string;
}

export interface Supplier {
  id: string;
  name: string;
  contactInformation: string;
}

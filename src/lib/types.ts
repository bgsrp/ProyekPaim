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

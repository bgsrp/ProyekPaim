import { AlertTriangle, Package, PackageCheck, Truck } from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { mockDrugs } from '@/lib/data';
import { DataTable } from '@/components/dashboard/inventory-table/data-table';
import { columns } from '@/components/dashboard/inventory-table/columns';
import { addDays, isBefore } from 'date-fns';

export default function DashboardPage() {
  const totalDrugs = mockDrugs.length;
  const lowStockDrugs = mockDrugs.filter(
    (drug) => drug.stock < drug.reorderPoint
  ).length;
  const expiringSoonDrugs = mockDrugs.filter((drug) =>
    isBefore(new Date(drug.expiryDate), addDays(new Date(), 90))
  ).length;

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard
          title="Total Produk"
          value={totalDrugs.toString()}
          icon={Package}
          description="Jumlah obat unik"
        />
        <StatCard
          title="Stok Tersedia"
          value={(totalDrugs - lowStockDrugs).toString()}
          icon={PackageCheck}
          description="Produk dengan tingkat stok aman"
        />
        <StatCard
          title="Stok Menipis"
          value={lowStockDrugs.toString()}
          icon={AlertTriangle}
          description="Produk di bawah titik pemesanan ulang"
        />
        <StatCard
          title="Segera Kedaluwarsa"
          value={expiringSoonDrugs.toString()}
          icon={Truck}
          description="Produk kedaluwarsa dalam 90 hari"
        />
      </div>
      <div>
        <DataTable columns={columns} data={mockDrugs} />
      </div>
    </>
  );
}

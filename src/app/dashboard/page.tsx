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
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard
          title="Total Products"
          value={totalDrugs.toString()}
          icon={Package}
          description="Number of unique drugs"
        />
        <StatCard
          title="In Stock"
          value={(totalDrugs - lowStockDrugs).toString()}
          icon={PackageCheck}
          description="Products with healthy stock levels"
        />
        <StatCard
          title="Low Stock"
          value={lowStockDrugs.toString()}
          icon={AlertTriangle}
          description="Products below reorder point"
        />
        <StatCard
          title="Expiring Soon"
          value={expiringSoonDrugs.toString()}
          icon={Truck}
          description="Products expiring in 90 days"
        />
      </div>
      <div>
        <DataTable columns={columns} data={mockDrugs} />
      </div>
    </>
  );
}

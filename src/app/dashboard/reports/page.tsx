import { DataTable } from "@/components/dashboard/expiring-soon-table/data-table";
import { columns } from "@/components/dashboard/expiring-soon-table/columns";
import { mockDrugs } from "@/lib/data";
import { addDays, isBefore, isAfter } from 'date-fns';

export default function ReportsPage() {
    const expiringSoon = mockDrugs.filter(drug => 
        isBefore(new Date(drug.expiryDate), addDays(new Date(), 90)) &&
        isAfter(new Date(drug.expiryDate), new Date())
    );

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">Laporan</h1>
            <DataTable columns={columns} data={expiringSoon} />
        </div>
    )
}

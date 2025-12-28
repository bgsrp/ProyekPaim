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
        <div>
            <DataTable columns={columns} data={expiringSoon} />
        </div>
    )
}
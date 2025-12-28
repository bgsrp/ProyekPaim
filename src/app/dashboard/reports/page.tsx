'use client';

import { DataTable } from "@/components/dashboard/expiring-soon-table/data-table";
import { columns } from "@/components/dashboard/expiring-soon-table/columns";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { type Drug } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { addDays, isBefore, isAfter } from 'date-fns';
import { Skeleton } from "@/components/ui/skeleton";

export default function ReportsPage() {
    const firestore = useFirestore();
    const drugsCollection = useMemoFirebase(
        () => (firestore ? collection(firestore, 'drugs') : null),
        [firestore]
    );
    const { data: drugs, isLoading } = useCollection<Drug>(drugsCollection);

    if (isLoading) {
        return (
            <div className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight">Laporan</h1>
                <Skeleton className="h-96" />
            </div>
        )
    }

    const expiringSoon = drugs?.filter(drug => 
        isBefore(new Date(drug.expiryDate), addDays(new Date(), 90)) &&
        isAfter(new Date(drug.expiryDate), new Date())
    ) ?? [];

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">Laporan</h1>
            <DataTable columns={columns} data={expiringSoon} />
        </div>
    )
}

'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { type Drug, type Transaction, type TransactionWithDrugName } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Skeleton } from "@/components/ui/skeleton";
import { DataTable } from '@/components/dashboard/transactions-table/data-table';
import { columns } from '@/components/dashboard/transactions-table/columns';

export default function TransactionsPage() {
    const firestore = useFirestore();

    const transactionsCollection = useMemoFirebase(
        () => (firestore ? collection(firestore, 'transactions') : null),
        [firestore]
    );
    const { data: transactions, isLoading: isLoadingTransactions } = useCollection<Transaction>(transactionsCollection);

    const drugsCollection = useMemoFirebase(
        () => (firestore ? collection(firestore, 'drugs') : null),
        [firestore]
    );
    const { data: drugs, isLoading: isLoadingDrugs } = useCollection<Drug>(drugsCollection);

    if (isLoadingTransactions || isLoadingDrugs) {
        return (
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold tracking-tight">Transaksi</h1>
                    <Skeleton className="h-10 w-36" />
                </div>
                <Skeleton className="h-96" />
            </div>
        )
    }
    
    // Augment transactions with drug names and supplier
    const augmentedTransactions: TransactionWithDrugName[] = transactions?.map(tx => {
        const drug = drugs?.find(d => d.id === tx.drugId);
        return {
            ...tx,
            drugName: drug?.name || 'Unknown',
            supplier: drug?.supplier || 'Unknown',
        }
    }) ?? [];


    return (
        <div className="space-y-4">
            <DataTable columns={columns} data={augmentedTransactions} drugs={drugs ?? []} />
        </div>
    )
}

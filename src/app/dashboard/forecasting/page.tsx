'use client';

import { ForecastingCard } from "@/components/dashboard/forecasting-card";
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { type Drug } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Skeleton } from "@/components/ui/skeleton";

export default function ForecastingPage() {
    const firestore = useFirestore();
    const drugsCollection = useMemoFirebase(
        () => (firestore ? collection(firestore, 'drugs') : null),
        [firestore]
    );
    const { data: drugs, isLoading } = useCollection<Drug>(drugsCollection);

    if (isLoading) {
        return (
            <div className="space-y-4">
                <h1 className="text-3xl font-bold tracking-tight">Peramalan</h1>
                <Skeleton className="h-[500px]" />
            </div>
        )
    }

    return (
        <div className="space-y-4">
            <h1 className="text-3xl font-bold tracking-tight">Peramalan</h1>
            <ForecastingCard drugs={drugs ?? []} />
        </div>
    )
}

'use client';

import {
  AlertTriangle,
  Package,
  PackageCheck,
  Truck,
  PlusCircle,
  PackageX
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/stat-card';
import { DataTable } from '@/components/dashboard/inventory-table/data-table';
import { columns } from '@/components/dashboard/inventory-table/columns';
import { addDays, isBefore } from 'date-fns';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { type Drug, type Supplier } from '@/lib/types';
import { collection, writeBatch, doc } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { mockDrugs, mockSuppliers } from '@/lib/data';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DashboardPage() {
  const firestore = useFirestore();
  const { toast } = useToast();
  const drugsCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, 'drugs') : null),
    [firestore]
  );
  const { data: drugs, isLoading } = useCollection<Drug>(drugsCollection);
  const [isSeeding, setIsSeeding] = useState(false);

  const handleSeedData = async () => {
    if (!firestore) return;
    setIsSeeding(true);
    try {
      const batch = writeBatch(firestore);
      const drugsCol = collection(firestore, 'drugs');
      mockDrugs.forEach((drug) => {
        const docRef = doc(drugsCol); 
        batch.set(docRef, { ...drug, id: docRef.id });
      });
      
      const suppliersCol = collection(firestore, 'suppliers');
       mockSuppliers.forEach((supplier) => {
        const docRef = doc(suppliersCol);
        batch.set(docRef, { ...supplier, id: docRef.id });
      });

      await batch.commit();
      toast({
        title: 'Berhasil',
        description: 'Data contoh telah berhasil ditambahkan.',
      });
    } catch (error) {
      console.error('Error seeding data:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal',
        description: 'Terjadi kesalahan saat menambahkan data contoh.',
      });
    } finally {
      setIsSeeding(false);
    }
  };

  const totalDrugs = drugs?.length ?? 0;
  
  const inStockDrugs = drugs?.filter((drug) => drug.stock > 0).length ?? 0;

  const lowStockDrugs =
    drugs?.filter((drug) => drug.stock > 0 && drug.stock < drug.reorderPoint).length ?? 0;
    
  const expiringSoonDrugs =
    drugs?.filter(
      (drug) =>
        drug.expiryDate &&
        isBefore(new Date(drug.expiryDate), addDays(new Date(), 90))
    ).length ?? 0;
    
  if (isLoading) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
        <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
        <div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  // Handle empty state after loading
  if (!drugs || drugs.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed shadow-sm">
        <div className="flex flex-col items-center gap-1 text-center">
          <h3 className="text-2xl font-bold tracking-tight">
            Anda belum memiliki data obat
          </h3>
          <p className="text-sm text-muted-foreground mb-4">
            Mulai dengan menambahkan data contoh untuk melihat fungsionalitas aplikasi.
          </p>
          <Button onClick={handleSeedData} disabled={isSeeding}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {isSeeding ? 'Menambahkan data...' : 'Isi Data Contoh'}
          </Button>
        </div>
      </div>
    );
  }


  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Dasbor</h1>
        {drugs && drugs.length > 0 && (
           <Button variant="outline" size="sm" onClick={handleSeedData} disabled={isSeeding}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {isSeeding ? 'Memuat...' : 'Isi Ulang Data Contoh'}
          </Button>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <StatCard
          title="Total Produk"
          value={totalDrugs.toString()}
          icon={Package}
          description="Jumlah jenis obat unik"
        />
        <StatCard
          title="Stok Tersedia"
          value={inStockDrugs.toString()}
          icon={PackageCheck}
          description="Produk dengan stok di atas nol"
        />
        <StatCard
          title="Stok Menipis"
          value={lowStockDrugs.toString()}
          icon={AlertTriangle}
          description="Produk di bawah titik pemesanan ulang"
          className="bg-amber-50/80 border-amber-200 text-amber-900 dark:bg-amber-950/50 dark:border-amber-800 dark:text-amber-200"
        />
        <StatCard
          title="Segera Kedaluwarsa"
          value={expiringSoonDrugs.toString()}
          icon={Truck}
          description="Produk kedaluwarsa dalam 90 hari"
          className="bg-rose-50/80 border-rose-200 text-rose-900 dark:bg-rose-950/50 dark:border-rose-800 dark:text-rose-200"
        />
      </div>
      <div>
        <DataTable columns={columns} data={drugs ?? []} />
      </div>
    </div>
  );
}

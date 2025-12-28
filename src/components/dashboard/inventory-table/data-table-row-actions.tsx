'use client';
import { Row } from '@tanstack/react-table';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Drug } from '@/lib/types';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  earlyProcurementWarningsAction,
  reorderRecommendationsAction,
} from '@/app/actions';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ReorderRecommendationsOutput } from '@/ai/flows/reorder-recommendations';
import type { EarlyProcurementWarningsOutput } from '@/ai/flows/early-procurement-warnings';
import { useFirestore } from '@/firebase';
import { doc, writeBatch, collection, query, where, getDocs } from 'firebase/firestore';

interface DataTableRowActionsProps<TData> {
  row: Row<TData>;
}

function AIContent<T>({
  fetcher,
  children,
}: {
  fetcher: () => Promise<T>;
  children: (data: T) => React.ReactNode;
}) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFetch = async () => {
    setLoading(true);
    setData(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Gagal mendapatkan rekomendasi AI.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <Button onClick={handleFetch} disabled={loading}>
        {loading ? 'Membuat...' : 'Dapatkan Rekomendasi AI'}
      </Button>
      {loading && <Skeleton className="h-24 w-full" />}
      {data && children(data)}
    </div>
  );
}

export function DataTableRowActions<TData>({
  row,
}: DataTableRowActionsProps<TData>) {
  const drug = row.original as Drug;
  const firestore = useFirestore();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAlertOpen, setIsAlertOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const {toast} = useToast();

  const handleDelete = async () => {
    if (!firestore) return;
    setIsDeleting(true);
    try {
        const batch = writeBatch(firestore);

        // 1. Reference to the drug to be deleted
        const drugRef = doc(firestore, 'drugs', drug.id);

        // 2. Find and delete all related transactions
        const transactionsQuery = query(collection(firestore, 'transactions'), where('drugId', '==', drug.id));
        const transactionsSnapshot = await getDocs(transactionsQuery);
        transactionsSnapshot.forEach(doc => {
            batch.delete(doc.ref);
        });

        // 3. Delete the drug itself
        batch.delete(drugRef);
        
        // 4. Commit the batch
        await batch.commit();

      toast({
        title: 'Obat Dihapus',
        description: `${drug.name} dan semua transaksinya telah berhasil dihapus.`,
      });
      setIsAlertOpen(false); // Close confirmation dialog
    } catch (error) {
      console.error('Error deleting document and its transactions:', error);
      toast({
        variant: 'destructive',
        title: 'Gagal Menghapus',
        description: 'Terjadi kesalahan saat menghapus obat.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>{drug.name}</DialogTitle>
            <DialogDescription>Kode: {drug.code}</DialogDescription>
          </DialogHeader>
          <Tabs defaultValue="recommendation">
            <TabsList>
              <TabsTrigger value="recommendation">Pemesanan Ulang</TabsTrigger>
              <TabsTrigger value="warning">Peringatan Pengadaan</TabsTrigger>
            </TabsList>
            <TabsContent value="recommendation">
              <AIContent<ReorderRecommendationsOutput>
                fetcher={() =>
                  reorderRecommendationsAction({
                    drugCode: drug.code,
                    currentStock: drug.stock,
                    reorderPoint: drug.reorderPoint,
                    predictedDemand: drug.stock * 3, // mock
                    leadTimeInDays: drug.leadTimeDays,
                    averageDailyUsage: drug.averageDailyUsage,
                  })
                }
              >
                {(data) => (
                  <Alert>
                    <AlertTitle>Rekomendasi Pemesanan Ulang</AlertTitle>
                    <AlertDescription>
                      <p className="font-bold text-lg">
                        Pesan: {data.reorderQuantity} unit
                      </p>
                      <p className="text-sm">{data.reasoning}</p>
                    </AlertDescription>
                  </Alert>
                )}
              </AIContent>
            </TabsContent>
            <TabsContent value="warning">
              <AIContent<EarlyProcurementWarningsOutput>
                fetcher={() =>
                  earlyProcurementWarningsAction({
                    drugName: drug.name,
                    currentStock: drug.stock,
                    reorderPoint: drug.reorderPoint,
                    leadTimeDays: drug.leadTimeDays,
                    predictedDemandNext30Days: drug.averageDailyUsage * 30,
                  })
                }
              >
                {(data) => (
                  <Alert variant={data.shouldOrder ? 'destructive' : 'default'}>
                    <AlertTitle>Peringatan Pengadaan Dini</AlertTitle>
                    <AlertDescription>
                      <p className="font-bold text-lg">
                        Urgensi: {data.urgency}
                      </p>
                      {data.shouldOrder && (
                        <p className="font-semibold">
                          Pesanan yang Direkomendasikan: {data.quantityToOrder}{' '}
                          unit
                        </p>
                      )}
                      <p className="text-sm">{data.reason}</p>
                    </AlertDescription>
                  </Alert>
                )}
              </AIContent>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
      
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
           <DialogHeader>
             <DialogTitle>Ubah Data Obat</DialogTitle>
             <DialogDescription>
               Perbarui detail untuk {drug.name}. Form ubah akan ada di sini.
             </DialogDescription>
           </DialogHeader>
           {/* TODO: Add Drug Edit Form Component here */}
            <p className="text-center py-8 text-muted-foreground">Form untuk mengubah data obat akan segera hadir.</p>
        </DialogContent>
      </Dialog>


      <AlertDialog open={isAlertOpen} onOpenChange={setIsAlertOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda benar-benar yakin?</AlertDialogTitle>
            <AlertDialogDescription>
              Tindakan ini tidak dapat dibatalkan. Ini akan menghapus data obat
              <span className="font-semibold"> {drug.name} </span>
              dan semua riwayat transaksinya secara permanen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Batal</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              disabled={isDeleting}
              className="bg-destructive hover:bg-destructive/90"
            >
              {isDeleting ? 'Menghapus...' : 'Ya, Hapus'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="flex h-8 w-8 p-0 data-[state=open]:bg-muted"
          >
            <MoreHorizontal className="h-4 w-4" />
            <span className="sr-only">Buka menu</span>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-[160px]">
          <DropdownMenuItem onSelect={() => setIsDetailOpen(true)}>
            Lihat Detail
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setIsEditOpen(true)}>
            Ubah
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setIsAlertOpen(true)}
            className="text-red-600 focus:text-red-600 focus:bg-red-50"
          >
            Hapus
            <DropdownMenuShortcut>
              <Trash2 className="h-4 w-4" />
            </DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
}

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
import { MoreHorizontal } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  earlyProcurementWarningsAction,
  reorderRecommendationsAction,
} from '@/app/actions';
import { useState } from 'react';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { ReorderRecommendationsOutput } from '@/ai/flows/reorder-recommendations';
import type { EarlyProcurementWarningsOutput } from '@/ai/flows/early-procurement-warnings';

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

  return (
    <Dialog>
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
          <DialogTrigger asChild>
            <DropdownMenuItem>Lihat Detail</DropdownMenuItem>
          </DialogTrigger>
          <DropdownMenuItem>Ubah</DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem>
            Hapus
            <DropdownMenuShortcut>⌘⌫</DropdownMenuShortcut>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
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
                <Alert
                  variant={data.shouldOrder ? 'destructive' : 'default'}
                >
                  <AlertTitle>Peringatan Pengadaan Dini</AlertTitle>
                  <AlertDescription>
                    <p className="font-bold text-lg">
                      Urgensi: {data.urgency}
                    </p>
                    {data.shouldOrder && (
                      <p className="font-semibold">
                        Pesanan yang Direkomendasikan: {data.quantityToOrder} unit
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
  );
}

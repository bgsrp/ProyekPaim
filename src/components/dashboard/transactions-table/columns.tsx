'use client';

import { ColumnDef } from '@tanstack/react-table';
import { TransactionWithDrugName } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowUpDown, ArrowDown, ArrowUp } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';
import { Badge } from '@/components/ui/badge';

export const columns: ColumnDef<TransactionWithDrugName>[] = [
  {
    accessorKey: 'date',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Tanggal
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = row.getValue('date');
      if (!date || typeof date !== 'string') return null;
      return <span>{format(new Date(date), 'dd MMM yyyy, HH:mm', { locale: id })}</span>
    }
  },
  {
    accessorKey: 'drugName',
    header: 'Nama Obat',
  },
  {
    accessorKey: 'type',
    header: 'Tipe',
    cell: ({ row }) => {
        const type = row.getValue('type') as string;
        const isIncoming = type === 'incoming';
        return (
            <Badge variant={isIncoming ? 'secondary' : 'outline'} className={`border-none ${isIncoming ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-amber-100 text-amber-900 dark:bg-amber-950 dark:text-amber-200'}`}>
                {isIncoming ? <ArrowDown className="mr-1 h-3 w-3" /> : <ArrowUp className="mr-1 h-3 w-3" />}
                {isIncoming ? 'Masuk' : 'Keluar'}
            </Badge>
        )
    }
  },
  {
    accessorKey: 'quantity',
    header: 'Jumlah',
    cell: ({ row }) => {
        const type = row.original.type;
        const quantity = row.getValue('quantity') as number;
        const isIncoming = type === 'incoming';
        return (
            <span className={isIncoming ? 'text-emerald-600' : 'text-amber-600'}>
                {isIncoming ? '+' : '-'} {quantity}
            </span>
        )
    }
  },
  {
    accessorKey: 'batchNumber',
    header: 'No. Batch',
  },
  {
      accessorKey: 'supplier',
      header: 'Pemasok',
  }
];

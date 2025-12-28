'use client';

import { ColumnDef } from '@tanstack/react-table';
import { Drug } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import { format, differenceInDays } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import { id } from 'date-fns/locale';

export const columns: ColumnDef<Drug>[] = [
  {
    accessorKey: 'name',
    header: 'Nama',
  },
  {
    accessorKey: 'code',
    header: 'Kode',
  },
  {
    accessorKey: 'stock',
    header: 'Jumlah Stok',
  },
  {
    accessorKey: 'expiryDate',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Tanggal Kedaluwarsa
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      const date = new Date(row.getValue('expiryDate'));
      const formattedDate = format(date, 'PPP', { locale: id });
      const daysLeft = differenceInDays(date, new Date());
      let badgeColor = "bg-green-500";
      if (daysLeft < 30) badgeColor = "bg-red-500";
      else if (daysLeft < 60) badgeColor = "bg-yellow-500";

      return (
        <div className="flex items-center gap-2">
            <span>{formattedDate}</span>
            <Badge className={`${badgeColor} text-white`}>{daysLeft} hari lagi</Badge>
        </div>
      );
    },
    sortingFn: 'datetime',
  },
  {
      accessorKey: 'supplier',
      header: 'Pemasok'
  }
];

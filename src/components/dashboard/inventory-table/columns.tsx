'use client';

import { ColumnDef } from '@tanstack/react-table';

import { Checkbox } from '@/components/ui/checkbox';
import { Drug } from '@/lib/types';
import { DataTableRowActions } from './data-table-row-actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ArrowUpDown } from 'lucide-react';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

export const columns: ColumnDef<Drug>[] = [
  {
    id: 'select',
    header: ({ table }) => (
      <Checkbox
        checked={
          table.getIsAllPageRowsSelected() ||
          (table.getIsSomePageRowsSelected() && 'indeterminate')
        }
        onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
        aria-label="Pilih semua"
        className="translate-y-[2px]"
      />
    ),
    cell: ({ row }) => (
      <Checkbox
        checked={row.getIsSelected()}
        onCheckedChange={(value) => row.toggleSelected(!!value)}
        aria-label="Pilih baris"
        className="translate-y-[2px]"
      />
    ),
    enableSorting: false,
    enableHiding: false,
  },
  {
    accessorKey: 'name',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Nama
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return (
        <div className="flex space-x-2">
          <span className="max-w-[300px] truncate font-medium">
            {row.getValue('name')}
          </span>
        </div>
      );
    },
  },
  {
    accessorKey: 'stock',
    header: ({ column }) => {
      return (
        <Button
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
        >
          Stok
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );
    },
    cell: ({ row }) => {
      return <div className="text-right font-medium">{row.getValue('stock')}</div>;
    },
  },
  {
    id: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const drug = row.original;
      let status: 'Stok Tersedia' | 'Stok Menipis' | 'Stok Habis' = 'Stok Tersedia';
      if (drug.stock <= 0) {
        status = 'Stok Habis';
      } else if (drug.stock < drug.reorderPoint) {
        status = 'Stok Menipis';
      }

      return (
        <Badge
          variant={
            status === 'Stok Tersedia'
              ? 'secondary'
              : status === 'Stok Menipis'
              ? 'default'
              : 'destructive'
          }
          className={status === 'Stok Menipis' ? 'bg-yellow-500/80 text-yellow-950' : ''}
        >
          {status}
        </Badge>
      );
    },
  },
  {
    accessorKey: 'category',
    header: 'Kategori',
  },
  {
    accessorKey: 'expiryDate',
    header: 'Tanggal Kedaluwarsa',
    cell: ({ row }) => {
        return <span>{format(new Date(row.getValue('expiryDate')), 'MMM yyyy', { locale: id })}</span>
    }
  },
  {
    id: 'actions',
    cell: ({ row }) => <DataTableRowActions row={row} />,
  },
];

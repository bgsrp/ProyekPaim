'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form"
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Drug, Supplier, Transaction } from '@/lib/types';
import { PlusCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useFirestore } from '@/firebase';
import { collection, addDoc, doc, runTransaction, getDoc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

const formSchema = z.object({
  drugId: z.string().min(1, { message: "Obat harus dipilih." }),
  type: z.enum(["incoming", "outgoing"], { required_error: "Tipe transaksi harus dipilih." }),
  quantity: z.coerce.number().int().gt(0, { message: "Jumlah harus lebih besar dari 0." }),
  batchNumber: z.string().min(1, { message: "Nomor batch harus diisi." }),
  expiryDate: z.string().refine((val) => !isNaN(Date.parse(val)), { message: "Tanggal kadaluarsa tidak valid." }),
  supplierId: z.string().optional(),
}).refine(data => data.type !== 'incoming' || (data.type === 'incoming' && data.supplierId && data.supplierId.length > 0), {
    message: "Pemasok harus dipilih untuk transaksi obat masuk.",
    path: ["supplierId"],
});

const defaultValues = {
    drugId: '',
    type: 'incoming' as const,
    quantity: 0,
    batchNumber: '',
    expiryDate: '',
    supplierId: '',
};

export function AddTransactionDialog({ drugs, suppliers }: { drugs: Drug[], suppliers: Supplier[] }) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const firestore = useFirestore();
    const { toast } = useToast();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues,
    });

    useEffect(() => {
        if (open) {
            form.reset(defaultValues);
        }
    }, [open, form]);

    const transactionType = form.watch('type');

    async function onSubmit(values: z.infer<typeof formSchema>) {
        if (!firestore) return;
        setLoading(true);

        try {
            await runTransaction(firestore, async (firestoreTransaction) => {
                const drugRef = doc(firestore, 'drugs', values.drugId);
                const drugSnap = await firestoreTransaction.get(drugRef);
                if (!drugSnap.exists()) {
                    throw new Error("Obat tidak ditemukan!");
                }

                const currentStock = drugSnap.data().stock;
                let newStock;

                if (values.type === 'incoming') {
                    newStock = currentStock + values.quantity;
                } else {
                    if (currentStock < values.quantity) {
                        throw new Error("Stok tidak mencukupi untuk transaksi keluar.");
                    }
                    newStock = currentStock - values.quantity;
                }

                // 1. Update stock level
                firestoreTransaction.update(drugRef, { stock: newStock });

                // 2. Add transaction record
                const transactionCol = collection(firestore, 'transactions');
                const newTransaction: Omit<Transaction, 'id'> = {
                    drugId: values.drugId,
                    type: values.type,
                    quantity: values.quantity,
                    batchNumber: values.batchNumber,
                    expiryDate: new Date(values.expiryDate).toISOString(),
                    date: new Date().toISOString(),
                    supplierId: values.type === 'incoming' ? values.supplierId : undefined,
                };
                firestoreTransaction.set(doc(transactionCol), newTransaction);
            });

            toast({
                title: "Transaksi Berhasil",
                description: "Stok obat telah diperbarui dan transaksi telah dicatat.",
            });
            setOpen(false);

        } catch (error: any) {
            console.error("Transaction failed: ", error);
            toast({
                variant: 'destructive',
                title: "Transaksi Gagal",
                description: error.message || "Terjadi kesalahan saat menyimpan transaksi.",
            });
        } finally {
            setLoading(false);
        }
    }
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          Tambah Transaksi
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Catat Transaksi Baru</DialogTitle>
          <DialogDescription>
            Isi detail untuk mencatat pergerakan stok obat.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                        <FormItem className="space-y-3">
                            <FormLabel>Tipe Transaksi</FormLabel>
                            <FormControl>
                                <RadioGroup
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                                className="flex space-x-4"
                                >
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                    <RadioGroupItem value="incoming" />
                                    </FormControl>
                                    <FormLabel className="font-normal">Obat Masuk</FormLabel>
                                </FormItem>
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                    <FormControl>
                                    <RadioGroupItem value="outgoing" />
                                    </FormControl>
                                    <FormLabel className="font-normal">Obat Keluar</FormLabel>
                                </FormItem>
                                </RadioGroup>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                {transactionType === 'incoming' && (
                    <FormField
                        control={form.control}
                        name="supplierId"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel>Pemasok</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                                <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Pilih pemasok" />
                                </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                {suppliers.map(supplier => (
                                    <SelectItem key={supplier.id} value={supplier.id}>{supplier.name}</SelectItem>
                                ))}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                )}

                <FormField
                    control={form.control}
                    name="drugId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Obat</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} defaultValue="">
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Pilih obat yang ditransaksikan" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {drugs.map(drug => (
                                <SelectItem key={drug.id} value={drug.id}>{drug.name}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />

                <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Jumlah</FormLabel>
                        <FormControl>
                            <Input type="number" placeholder="0" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="batchNumber"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Nomor Batch</FormLabel>
                        <FormControl>
                            <Input placeholder="e.g. B12345" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="expiryDate"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Tanggal Kadaluarsa</FormLabel>
                        <FormControl>
                            <Input type="date" {...field} />
                        </FormControl>
                        <FormMessage />
                        </FormItem>
                    )}
                />
                <DialogFooter>
                    <Button type="submit" disabled={loading}>{loading ? "Menyimpan..." : "Simpan Transaksi"}</Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

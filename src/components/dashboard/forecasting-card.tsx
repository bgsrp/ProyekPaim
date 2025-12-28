'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Drug } from '@/lib/types';
import { useState } from 'react';
import { forecastDemandAction } from '@/app/actions';
import { toast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { Label } from '../ui/label';

interface ForecastResult {
  forecastData: { date: string; quantity: number }[];
  reorderRecommendation: string;
}

export function ForecastingCard({ drugs }: { drugs: Drug[] }) {
  const [selectedDrugId, setSelectedDrugId] = useState<string | null>(null);
  const [forecastHorizon, setForecastHorizon] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ForecastResult | null>(null);

  const handleForecast = async () => {
    if (!selectedDrugId) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Silakan pilih obat.',
      });
      return;
    }
    const selectedDrug = drugs.find((d) => d.id === selectedDrugId);
    if (!selectedDrug) return;

    setLoading(true);
    setResult(null);
    try {
      const response = await forecastDemandAction({
        drugName: selectedDrug.name,
        historicalData: selectedDrug.historicalData,
        forecastHorizonMonths: forecastHorizon,
      });

      // The AI returns a string, so we need to parse it.
      // This is a common pattern when working with LLM JSON output.
      const forecastData = JSON.parse(response.forecastData);
      setResult({ ...response, forecastData });
    } catch (error) {
      console.error(error);
      toast({
        variant: 'destructive',
        title: 'Peramalan Gagal',
        description:
          'Tidak dapat membuat peramalan. Model mungkin mengembalikan format yang tidak valid.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Peramalan Permintaan</CardTitle>
        <CardDescription>
          Prediksi permintaan obat di masa depan menggunakan data historis.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="grid gap-2 flex-1">
            <Label htmlFor="drug-select">Pilih Obat</Label>
            <Select onValueChange={setSelectedDrugId} value={selectedDrugId ?? undefined}>
              <SelectTrigger id="drug-select">
                <SelectValue placeholder="Pilih obat..." />
              </SelectTrigger>
              <SelectContent>
                {drugs.map((drug) => (
                  <SelectItem key={drug.id} value={drug.id}>
                    {drug.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="horizon-select">Horison Peramalan (Bulan)</Label>
            <Select
              onValueChange={(val) => setForecastHorizon(parseInt(val))}
              defaultValue="1"
            >
              <SelectTrigger id="horizon-select" className="w-full sm:w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 Bulan</SelectItem>
                <SelectItem value="2">2 Bulan</SelectItem>
                <SelectItem value="3">3 Bulan</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button onClick={handleForecast} disabled={loading}>
          {loading ? 'Membuat Peramalan...' : 'Jalankan Peramalan'}
        </Button>

        <div className="pt-4">
          {loading && <Skeleton className="h-80 w-full" />}
          {result && (
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="font-semibold mb-2">Permintaan yang Diramalkan</h3>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.forecastData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar
                        dataKey="quantity"
                        fill="hsl(var(--primary))"
                        name="Kuantitas yang Diramalkan"
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
              <div>
                 <h3 className="font-semibold mb-2">Rekomendasi AI</h3>
                <Alert>
                  <AlertTitle>Rekomendasi Pemesanan Ulang</AlertTitle>
                  <AlertDescription>
                    {result.reorderRecommendation}
                  </AlertDescription>
                </Alert>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

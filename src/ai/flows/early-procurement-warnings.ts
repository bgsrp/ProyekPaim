'use server';
/**
 * @fileOverview Implements the Early Procurement Warnings flow to advise logistics managers on the optimal time to order drugs.
 *
 * - earlyProcurementWarnings - A function that provides early warnings for drug reordering based on lead times.
 * - EarlyProcurementWarningsInput - The input type for the earlyProcurementWarnings function.
 * - EarlyProcurementWarningsOutput - The return type for the earlyProcurementWarnings function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const EarlyProcurementWarningsInputSchema = z.object({
  drugName: z.string().describe('The name of the drug.'),
  currentStock: z.number().describe('The current stock level of the drug.'),
  reorderPoint: z.number().describe('The reorder point for the drug.'),
  leadTimeDays: z.number().describe('The lead time in days for the drug from the supplier.'),
  predictedDemandNext30Days: z.number().describe('The predicted demand for the drug in the next 30 days.'),
});
export type EarlyProcurementWarningsInput = z.infer<typeof EarlyProcurementWarningsInputSchema>;

const EarlyProcurementWarningsOutputSchema = z.object({
  shouldOrder: z.boolean().describe('Whether an order should be placed.'),
  quantityToOrder: z.number().describe('The recommended quantity to order.'),
  urgency: z.string().describe('The urgency level for placing the order (e.g., high, medium, low).'),
  reason: z.string().describe('The reasoning behind the recommendation.'),
});
export type EarlyProcurementWarningsOutput = z.infer<typeof EarlyProcurementWarningsOutputSchema>;

export async function earlyProcurementWarnings(input: EarlyProcurementWarningsInput): Promise<EarlyProcurementWarningsOutput> {
  return earlyProcurementWarningsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'earlyProcurementWarningsPrompt',
  input: {schema: EarlyProcurementWarningsInputSchema},
  output: {schema: EarlyProcurementWarningsOutputSchema},
  prompt: `Anda adalah seorang manajer logistik ahli di sebuah apotek rumah sakit. Anda harus memberikan semua respons dalam Bahasa Indonesia. Berdasarkan informasi yang diberikan, tentukan apakah pesanan harus dilakukan untuk obat tersebut, jumlah yang harus dipesan, tingkat urgensi, dan alasan di balik rekomendasi Anda.

Nama Obat: {{drugName}}
Stok Saat Ini: {{currentStock}}
Titik Pemesanan Ulang: {{reorderPoint}}
Waktu Tunggu (Hari): {{leadTimeDays}}
Permintaan Prediksi (30 Hari Berikutnya): {{predictedDemandNext30Days}}

Pertimbangkan waktu tunggu, permintaan prediksi, dan titik pemesanan ulang untuk memberikan rekomendasi yang jelas. Kembalikan dalam format JSON terstruktur.
`,
});

const earlyProcurementWarningsFlow = ai.defineFlow(
  {
    name: 'earlyProcurementWarningsFlow',
    inputSchema: EarlyProcurementWarningsInputSchema,
    outputSchema: EarlyProcurementWarningsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

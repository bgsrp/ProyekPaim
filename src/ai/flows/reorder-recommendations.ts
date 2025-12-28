'use server';

/**
 * @fileOverview A flow for generating reorder recommendations based on stock levels and predicted demand.
 *
 * - reorderRecommendations - A function that generates reorder recommendations.
 * - ReorderRecommendationsInput - The input type for the reorderRecommendations function.
 * - ReorderRecommendationsOutput - The return type for the reorderRecommendations function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReorderRecommendationsInputSchema = z.object({
  drugCode: z.string().describe('The code of the drug to generate a reorder recommendation for.'),
  currentStock: z.number().describe('The current stock level of the drug.'),
  reorderPoint: z.number().describe('The reorder point for the drug.'),
  predictedDemand: z.number().describe('The predicted demand for the drug in the next 1-3 months.'),
  leadTimeInDays: z.number().describe('The lead time in days required to receive the drug after ordering.'),
  averageDailyUsage: z.number().describe('The average daily usage of the drug.'),
});
export type ReorderRecommendationsInput = z.infer<typeof ReorderRecommendationsInputSchema>;

const ReorderRecommendationsOutputSchema = z.object({
  reorderQuantity: z
    .number()
    .describe(
      'The recommended quantity of the drug to reorder to minimize storage costs and prevent stockouts.'
    ),
  reasoning: z.string().describe('The reasoning behind the reorder quantity recommendation.'),
});
export type ReorderRecommendationsOutput = z.infer<typeof ReorderRecommendationsOutputSchema>;

export async function reorderRecommendations(
  input: ReorderRecommendationsInput
): Promise<ReorderRecommendationsOutput> {
  return reorderRecommendationsFlow(input);
}

const reorderRecommendationsPrompt = ai.definePrompt({
  name: 'reorderRecommendationsPrompt',
  input: {schema: ReorderRecommendationsInputSchema},
  output: {schema: ReorderRecommendationsOutputSchema},
  prompt: `Anda adalah seorang manajer logistik ahli di lingkungan rumah sakit. Anda harus memberikan semua respons dalam Bahasa Indonesia. Berdasarkan tingkat stok saat ini, titik pemesanan ulang, permintaan prediksi, waktu tunggu, dan penggunaan harian rata-rata dari suatu obat tertentu, Anda harus merekomendasikan kuantitas pemesanan ulang yang meminimalkan biaya penyimpanan dan mencegah kehabisan stok.

Kode Obat: {{{drugCode}}}
Stok Saat Ini: {{{currentStock}}}
Titik Pemesanan Ulang: {{{reorderPoint}}}
Permintaan Prediksi (1-3 bulan ke depan): {{{predictedDemand}}}
Waktu Tunggu (hari): {{{leadTimeInDays}}}
Penggunaan Harian Rata-rata: {{{averageDailyUsage}}}

Pertimbangkan faktor-faktor ini:
- Stok pengaman untuk menutupi lonjakan permintaan tak terduga selama waktu tunggu.
- Kapasitas dan biaya penyimpanan.
- Potensi limbah dari obat yang kedaluwarsa.

Berikan rekomendasi singkat untuk kuantitas pemesanan ulang dan penjelasan singkat mengenai alasan Anda.`,
});

const reorderRecommendationsFlow = ai.defineFlow(
  {
    name: 'reorderRecommendationsFlow',
    inputSchema: ReorderRecommendationsInputSchema,
    outputSchema: ReorderRecommendationsOutputSchema,
  },
  async input => {
    const {output} = await reorderRecommendationsPrompt(input);
    return output!;
  }
);

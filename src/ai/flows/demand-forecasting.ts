'use server';

/**
 * @fileOverview This file implements the demand forecasting flow for the PharmaInsight application.
 *
 * - forecastDemand -  forecasts drug demand for the next 1-3 months based on historical data.
 * - ForecastDemandInput - The input type for the forecastDemand function.
 * - ForecastDemandOutput - The return type for the forecastDemand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ForecastDemandInputSchema = z.object({
  historicalData: z
    .string()
    .describe(
      'Historical drug usage data in JSON format.  Must contain `date` and `quantity` fields.'
    ),
  forecastHorizonMonths: z
    .number()
    .min(1)
    .max(3)
    .describe('The number of months to forecast demand for (1-3).'),
  drugName: z.string().describe('The name of the drug to forecast.'),
});

export type ForecastDemandInput = z.infer<typeof ForecastDemandInputSchema>;

const ForecastDemandOutputSchema = z.object({
  forecastData: z.string().describe('The forecasted drug demand data in JSON format, with date and quantity.'),
  reorderRecommendation: z
    .string()
    .describe(
      'A recommendation for when to reorder the drug, including quantity, based on the forecast and current stock levels.'
    ),
});

export type ForecastDemandOutput = z.infer<typeof ForecastDemandOutputSchema>;

export async function forecastDemand(input: ForecastDemandInput): Promise<ForecastDemandOutput> {
  return forecastDemandFlow(input);
}

const forecastDemandPrompt = ai.definePrompt({
  name: 'forecastDemandPrompt',
  input: {schema: ForecastDemandInputSchema},
  output: {schema: ForecastDemandOutputSchema},
  prompt: `Anda adalah seorang ahli logistik di industri farmasi. Anda harus memberikan semua respons dalam Bahasa Indonesia.

Anda ditugaskan untuk meramalkan permintaan obat di sebuah rumah sakit. Berdasarkan data historis, Anda akan meramalkan permintaan untuk 1-3 bulan ke depan dan memberikan rekomendasi pemesanan ulang.

Data Historis untuk {{{drugName}}}:
{{historicalData}}

Horison Peramalan: {{forecastHorizonMonths}} bulan

Sediakan data peramalan dalam format JSON dengan tanggal dan kuantitas. Kemudian, berdasarkan peramalan tersebut, berikan juga rekomendasi pemesanan ulang dengan mempertimbangkan waktu tunggu (lead time) obat pada umumnya.

Pastikan JSON dapat di-parse.

Ikuti skema output dengan tepat.`,
});

const forecastDemandFlow = ai.defineFlow(
  {
    name: 'forecastDemandFlow',
    inputSchema: ForecastDemandInputSchema,
    outputSchema: ForecastDemandOutputSchema,
  },
  async input => {
    const {output} = await forecastDemandPrompt(input);
    return output!;
  }
);

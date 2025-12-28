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
  prompt: `You are a logistics expert in the pharmaceutical industry.

You are tasked with forecasting the demand for drugs in a hospital setting.  Based on historical data, you will forecast the demand for the next 1-3 months and provide a reorder recommendation.

Historical Data for {{{drugName}}}:
{{historicalData}}

Forecast Horizon: {{forecastHorizonMonths}} months

Provide the forecast data in JSON format with date and quantity. Then based on the forecast also provide a reorder recommendation taking into consideration typical lead times for drugs.

Make sure the JSON is parseable.

Follow the output schema exactly.`,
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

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
  prompt: `You are an expert logistics manager in a hospital pharmacy. Based on the provided information, determine if an order should be placed for the drug, the quantity to order, the urgency level, and the reasoning behind your recommendation.

Drug Name: {{drugName}}
Current Stock: {{currentStock}}
Reorder Point: {{reorderPoint}}
Lead Time (Days): {{leadTimeDays}}
Predicted Demand (Next 30 Days): {{predictedDemandNext30Days}}

Consider the lead time, predicted demand, and reorder point to provide a clear recommendation. Return structured JSON.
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

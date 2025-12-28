'use server';

import {
  forecastDemand,
  type ForecastDemandInput,
} from '@/ai/flows/demand-forecasting';
import {
  earlyProcurementWarnings,
  type EarlyProcurementWarningsInput,
} from '@/ai/flows/early-procurement-warnings';
import {
  reorderRecommendations,
  type ReorderRecommendationsInput,
} from '@/ai/flows/reorder-recommendations';

export async function forecastDemandAction(input: ForecastDemandInput) {
  const result = await forecastDemand(input);
  return result;
}

export async function reorderRecommendationsAction(
  input: ReorderRecommendationsInput
) {
  const result = await reorderRecommendations(input);
  return result;
}

export async function earlyProcurementWarningsAction(
  input: EarlyProcurementWarningsInput
) {
  const result = await earlyProcurementWarnings(input);
  return result;
}

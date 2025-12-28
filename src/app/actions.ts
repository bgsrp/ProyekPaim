'use server';

import {
  demandForecastingFlow,
  ForecastDemandInput,
} from '@/ai/flows/demand-forecasting';
import {
  earlyProcurementWarningsFlow,
  EarlyProcurementWarningsInput,
} from '@/ai/flows/early-procurement-warnings';
import {
  reorderRecommendationsFlow,
  ReorderRecommendationsInput,
} from '@/ai/flows/reorder-recommendations';

export async function forecastDemandAction(input: ForecastDemandInput) {
  const result = await demandForecastingFlow(input);
  return result;
}

export async function reorderRecommendationsAction(
  input: ReorderRecommendationsInput
) {
  const result = await reorderRecommendationsFlow(input);
  return result;
}

export async function earlyProcurementWarningsAction(
  input: EarlyProcurementWarningsInput
) {
  const result = await earlyProcurementWarningsFlow(input);
  return result;
}

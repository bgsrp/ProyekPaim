import { config } from 'dotenv';
config();

import '@/ai/flows/demand-forecasting.ts';
import '@/ai/flows/reorder-recommendations.ts';
import '@/ai/flows/early-procurement-warnings.ts';
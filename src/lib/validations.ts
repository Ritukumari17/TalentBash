import { z } from 'zod';

export const SalaryIngestSchema = z.object({
  company: z.string().min(1),
  role: z.string().min(1),
  level_standardized: z.enum(['L3', 'L4', 'L5', 'L6', 'SDE_I', 'SDE_II', 'SDE_III', 'Staff', 'Principal', 'IC4', 'IC5']),
  location: z.string().min(1),
  currency: z.enum(['INR', 'USD', 'GBP', 'EUR']),
  experience_years: z.number().int().min(0).max(50),
  base_salary: z.number().int().positive(),
  bonus: z.number().int().nonnegative().optional().default(0),
  stock: z.number().int().nonnegative().optional().default(0),
  source: z.enum(['CONTRIBUTOR', 'SCRAPED', 'AI_INFERRED']).default('CONTRIBUTOR'),
  confidence_score: z.number().min(0).max(1).optional(),
});

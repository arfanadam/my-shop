import { z } from 'zod';

export const productSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255),
  description: z.string().max(2000).optional().default(''),
  price: z.coerce.number().positive('Price must be greater than 0').max(999999),
  category: z.string().min(1).max(100).default('uncategorized'),
  image_url: z.string().url().optional().or(z.literal('')).default(''),
  stock: z.coerce.number().int('Stock must be a whole number').min(0, 'Stock cannot be negative'),
});

export const productIdSchema = z.object({
  id: z.coerce.number().int().positive(),
});

export const searchSchema = z.object({
  q: z.string().min(1).max(100),
  category: z.string().max(100).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20),
});

export type ProductInput = z.infer<typeof productSchema>;
export type ProductIdInput = z.infer<typeof productIdSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
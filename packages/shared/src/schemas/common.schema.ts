import { z } from 'zod';

export const idSchema = z.object({
  id: z.string().uuid('Invalid ID format'),
});

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const sortSchema = z.object({
  sortBy: z.string().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const paginationWithSortSchema = paginationSchema.merge(sortSchema);

export const dateRangeSchema = z.object({
  from: z.string().datetime({ message: 'Invalid date format' }),
  to: z.string().datetime({ message: 'Invalid date format' }),
}).refine(
  (data) => new Date(data.from) <= new Date(data.to),
  { message: '"from" date must be before or equal to "to" date' },
);

export const searchSchema = z.object({
  query: z.string().min(1).max(200).optional(),
});

export type IdInput = z.infer<typeof idSchema>;
export type PaginationInput = z.infer<typeof paginationSchema>;
export type SortInput = z.infer<typeof sortSchema>;
export type PaginationWithSortInput = z.infer<typeof paginationWithSortSchema>;
export type DateRangeInput = z.infer<typeof dateRangeSchema>;
export type SearchInput = z.infer<typeof searchSchema>;

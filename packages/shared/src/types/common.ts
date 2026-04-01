export type SortOrder = 'asc' | 'desc';

export interface Pagination {
  page: number;
  limit: number;
}

export interface SortParams {
  sortBy: string;
  sortOrder: SortOrder;
}

export interface PaginationWithSort extends Pagination, SortParams {}

export interface DateRange {
  from: string;
  to: string;
}

export interface SelectOption {
  label: string;
  value: string;
}

export type Nullable<T> = T | null;

export type Optional<T, K extends keyof T> = Omit<T, K> & Partial<Pick<T, K>>;

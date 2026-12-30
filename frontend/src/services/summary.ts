import { apiFetch } from '../lib/apiClient';
import type { ReadingStatus } from '../types/book';

export type BookSummary = {
  total: number;
  completed: number;
  averageRating: number;
};

export async function getBookSummary(
  accessToken: string,
  statusFilter: 'all' | ReadingStatus = 'all'
): Promise<BookSummary> {
  const query = statusFilter !== 'all' ? `?status=${encodeURIComponent(statusFilter)}` : '';
  return apiFetch<BookSummary>(`/api/summary${query}`, accessToken, {
    method: 'GET',
  });
}


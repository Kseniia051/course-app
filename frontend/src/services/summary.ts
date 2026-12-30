import type { Book } from '../types/book';

export type BookSummary = {
  total: number;
  completed: number;
  averageRating: number;
};

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

export async function getBookSummary(items: Book[]): Promise<BookSummary> {
  const response = await fetch(`${apiBaseUrl}/api/summary/books`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      items: items.map(({ status, rating }) => ({ status, rating })),
    }),
  });

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.error?.message ?? `Ошибка API: ${response.status}`
    );
  }

  return payload.data as BookSummary;
}

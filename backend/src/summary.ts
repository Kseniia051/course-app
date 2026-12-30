export type BookStatus = 'to_read' | 'reading' | 'completed';

export type SummaryBook = {
  status: BookStatus;
  rating: number;
};

export type BookSummary = {
  total: number;
  completed: number;
  averageRating: number;
};

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string
  ) {
    super(message);
  }
}

const allowedStatuses = new Set<string>(['to_read', 'reading', 'completed']);

function isSummaryBook(item: unknown): item is SummaryBook {
  if (!item || typeof item !== 'object') return false;
  const record = item as { status?: unknown; rating?: unknown };

  if (typeof record.status !== 'string' || !allowedStatuses.has(record.status)) {
    return false;
  }
  if (
    typeof record.rating !== 'number' ||
    !Number.isInteger(record.rating) ||
    record.rating < 0 ||
    record.rating > 5
  ) {
    return false;
  }
  return true;
}

export function parseSummaryBody(value: unknown): SummaryBook[] {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект');
  }

  const items = (value as { items?: unknown }).items;
  if (!Array.isArray(items) || items.length > 500) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Поле items должно быть массивом (не более 500 элементов)'
    );
  }

  if (!items.every(isSummaryBook)) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Некорректные поля элементов списка книг'
    );
  }

  return items;
}

export function calculateBookSummary(items: SummaryBook[]): BookSummary {
  const total = items.length;
  const completed = items.filter((item) => item.status === 'completed').length;
  const ratedBooks = items.filter((item) => item.rating > 0);

  const averageRating =
    ratedBooks.length === 0
      ? 0
      : Number(
          (
            ratedBooks.reduce((sum, item) => sum + item.rating, 0) /
            ratedBooks.length
          ).toFixed(2)
        );

  return {
    total,
    completed,
    averageRating,
  };
}

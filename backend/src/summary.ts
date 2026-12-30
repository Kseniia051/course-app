export type BookStatus = 'to_read' | 'reading' | 'completed';
export type SummaryStatusFilter = 'all' | BookStatus;

export type SummaryBook = {
  status: BookStatus;
  rating: number;
};

export type BookSummary = {
  total: number;
  completed: number;
  averageRating: number;
};

export type CreateBookInput = {
  genreId: string;
  title: string;
  author: string;
  status: BookStatus;
  rating: number;
  notes: string;
};

export class HttpError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>
  ) {
    super(message);
  }
}

const allowedStatuses = new Set<string>(['to_read', 'reading', 'completed']);

export function parseSummaryFilter(query: unknown): SummaryStatusFilter {
  const rawStatus = (query as { status?: unknown })?.status;
  if (rawStatus === undefined || rawStatus === '' || rawStatus === 'all') {
    return 'all';
  }
  if (typeof rawStatus !== 'string' || !allowedStatuses.has(rawStatus)) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Недопустимый параметр status для сводки'
    );
  }
  return rawStatus as BookStatus;
}

export function parseCreateBook(value: unknown): CreateBookInput {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'VALIDATION_ERROR', 'Ожидается JSON-объект');
  }

  const record = value as Record<string, unknown>;

  if ('owner_id' in record || 'ownerId' in record) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      'Контракт не принимает идентификатор владельца'
    );
  }

  const fields: Record<string, string> = {};

  const title = typeof record.title === 'string' ? record.title.trim() : '';
  if (title.length < 3 || title.length > 100) {
    fields.title = 'Название книги должно содержать от 3 до 100 символов.';
  }

  const author = typeof record.author === 'string' ? record.author.trim() : '';
  if (!author || author.length > 120) {
    fields.author = 'Укажите автора книги (до 120 символов).';
  }

  const genreRaw =
    typeof record.genre === 'string'
      ? record.genre.trim()
      : typeof record.genreId === 'string'
      ? record.genreId.trim()
      : '';
  if (!genreRaw || genreRaw.length > 50) {
    fields.genre = 'Укажите корректный жанр книги.';
  }

  const status = typeof record.status === 'string' ? record.status : '';
  if (!allowedStatuses.has(status)) {
    fields.status = 'Недопустимый статус чтения.';
  }

  const rating = record.rating;
  if (
    typeof rating !== 'number' ||
    !Number.isInteger(rating) ||
    rating < 0 ||
    rating > 5
  ) {
    fields.rating = 'Оценка должна быть целым числом от 0 до 5.';
  } else if (status === 'completed' && rating < 1) {
    fields.rating = 'Для прочитанной книги необходимо выставить оценку от 1 до 5.';
  }

  const notes = typeof record.notes === 'string' ? record.notes : '';
  if (notes.length > 2000) {
    fields.notes = 'Заметки не должны превышать 2000 символов.';
  }

  if (Object.keys(fields).length > 0) {
    throw new HttpError(
      400,
      'VALIDATION_ERROR',
      Object.values(fields)[0],
      fields
    );
  }

  return {
    genreId: genreRaw,
    title,
    author,
    status: status as BookStatus,
    rating: rating as number,
    notes,
  };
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


import express from 'express';
import cors from 'cors';
import { requireUser } from './authMiddleware.js';
import type { RequestAuth } from './authMiddleware.js';
import { createUserClient, mapSupabaseError } from './supabase.js';
import {
  calculateBookSummary,
  HttpError,
  parseCreateBook,
  parseSummaryFilter,
} from './summary.js';
import type { SummaryBook, SummaryStatusFilter } from './summary.js';

const app = express();

const rawPort = process.env.PORT ?? '3000';
const port = Number(rawPort);
if (!Number.isInteger(port) || port < 1) {
  throw new Error('PORT must be a positive integer');
}
const host = process.env.HOST ?? '0.0.0.0';

const rawOrigins = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';
const allowedOrigins = rawOrigins
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Разрешаем запросы без Origin (например, curl или health-check платформы)
      if (!origin) {
        callback(null, true);
        return;
      }
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new HttpError(403, 'CORS_FORBIDDEN', 'Origin не разрешён политикой CORS'));
    },
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '100kb' }));

app.use(
  (
    error: unknown,
    _request: express.Request,
    _response: express.Response,
    next: express.NextFunction
  ) => {
    if (error instanceof SyntaxError && 'body' in error) {
      next(new HttpError(400, 'VALIDATION_ERROR', 'Некорректный формат JSON'));
      return;
    }
    next(error);
  }
);

const bookColumns =
  'id, owner_id, genre_id, title, author, status, rating, notes, created_at, genres(id, name)';

async function loadAllBooksForSummary(
  token: string,
  statusFilter: SummaryStatusFilter
): Promise<SummaryBook[]> {
  const supabase = createUserClient(token);
  const pageSize = 500;
  const result: SummaryBook[] = [];

  for (let from = 0; ; from += pageSize) {
    let query = supabase
      .from('books')
      .select('status, rating')
      .order('created_at', { ascending: false })
      .range(from, from + pageSize - 1);

    if (statusFilter !== 'all') {
      query = query.eq('status', statusFilter);
    }

    const { data, error } = await query;
    if (error) {
      throw mapSupabaseError(error);
    }

    const page = (data ?? []) as SummaryBook[];
    result.push(...page);

    if (page.length < pageSize) {
      return result;
    }
  }
}

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.post('/api/books', requireUser, async (request, response) => {
  const input = parseCreateBook(request.body);
  const { token, userId } = response.locals.auth as RequestAuth;
  const supabase = createUserClient(token);

  const { data, error } = await supabase
    .from('books')
    .insert({
      owner_id: userId,
      genre_id: input.genreId,
      title: input.title,
      author: input.author,
      status: input.status,
      rating: input.rating,
      notes: input.notes,
    })
    .select(bookColumns)
    .single();

  if (error) {
    throw mapSupabaseError(error);
  }

  response.status(201).json({ data });
});

app.get('/api/summary', requireUser, async (request, response) => {
  const statusFilter = parseSummaryFilter(request.query);
  const { token } = response.locals.auth as RequestAuth;

  const items = await loadAllBooksForSummary(token, statusFilter);
  const data = calculateBookSummary(items);

  response.status(200).json({ data });
});

app.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
  });
});

app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction
  ) => {
    if (error instanceof HttpError) {
      response.status(error.status).json({
        error: {
          code: error.code,
          message: error.message,
          ...(error.fields ? { fields: error.fields } : {}),
        },
      });
      return;
    }

    console.error(error);
    response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
    });
  }
);

app.listen(port, host, () => {
  console.log(`API is listening on http://${host}:${port}`);
});

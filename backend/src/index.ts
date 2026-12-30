import express from 'express';
import cors from 'cors';
import {
  calculateBookSummary,
  HttpError,
  parseSummaryBody,
} from './summary.js';

const app = express();
const port = Number(process.env.PORT ?? 3000);
const frontendOrigin = process.env.FRONTEND_ORIGIN ?? 'http://localhost:5173';

app.use(
  cors({
    origin: frontendOrigin,
    methods: ['GET', 'POST'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json({ limit: '100kb' }));

// Перехват битого JSON от express.json как ошибка 400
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

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok' });
});

app.post('/api/summary/:kind', (request, response) => {
  if (request.params.kind !== 'books') {
    throw new HttpError(404, 'NOT_FOUND', 'Вид сводки не найден');
  }

  const items = parseSummaryBody(request.body);
  const data = calculateBookSummary(items);
  response.status(200).json({ data });
});

// Обработчик неизвестных маршрутов (404)
app.use((_request, response) => {
  response.status(404).json({
    error: { code: 'NOT_FOUND', message: 'Маршрут не найден' },
  });
});

// Общий обработчик ошибок (400 / 500)
app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction
  ) => {
    if (error instanceof HttpError) {
      response.status(error.status).json({
        error: { code: error.code, message: error.message },
      });
      return;
    }

    console.error(error);
    response.status(500).json({
      error: { code: 'INTERNAL_ERROR', message: 'Ошибка сервера' },
    });
  }
);

app.listen(port, () => {
  console.log(`API: http://localhost:${port}`);
});

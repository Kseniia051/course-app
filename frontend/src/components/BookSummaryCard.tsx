import { useEffect, useState } from 'react';
import { getBookSummary } from '../services/summary';
import type { BookSummary } from '../services/summary';
import type { Book, ReadingStatus } from '../types/book';

type BookSummaryCardProps = {
  books: Book[];
  accessToken: string;
  statusFilter: 'all' | ReadingStatus;
};

export function BookSummaryCard({
  books,
  accessToken,
  statusFilter,
}: BookSummaryCardProps) {
  const [summary, setSummary] = useState<BookSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Сбрасываем старую сводку при изменении списка книг или фильтра статуса
  useEffect(() => {
    setSummary(null);
    setError('');
  }, [books, statusFilter]);

  async function handleCalculate() {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const result = await getBookSummary(accessToken, statusFilter);
      setSummary(result);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Сервер сводки недоступен. Работа со списком книг продолжается.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section
      className="filter-panel"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        marginBottom: '20px',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
        }}
      >
        <h3 style={{ margin: 0 }}>Сводка по базе данных (Node → Supabase)</h3>
        <button
          type="button"
          className="btn-add"
          disabled={loading}
          onClick={handleCalculate}
        >
          {loading ? 'Расчёт...' : 'Рассчитать'}
        </button>
      </div>

      {loading && (
        <p role="status" style={{ margin: 0 }}>
          Загружаем сводку из базы через сервер...
        </p>
      )}

      {error && (
        <p className="error-alert" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}

      {!loading && !error && !summary && (
        <p style={{ margin: 0, color: '#666' }}>
          Нажмите «Рассчитать», чтобы получить статистику из базы данных.
        </p>
      )}

      {!loading && !error && summary && (
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <span><strong>Всего книг в БД:</strong> {summary.total}</span>
          <span><strong>Прочитано:</strong> {summary.completed}</span>
          <span>
            <strong>Средняя оценка:</strong>{' '}
            {summary.averageRating > 0 ? `${summary.averageRating} / 5 ⭐` : 'Нет оценок'}
          </span>
        </div>
      )}
    </section>
  );
}

import { useEffect, useState } from 'react';
import { getBookSummary } from '../services/summary';
import type { BookSummary } from '../services/summary';
import type { Book } from '../types/book';

type BookSummaryCardProps = {
  books: Book[];
};

export function BookSummaryCard({ books }: BookSummaryCardProps) {
  const [summary, setSummary] = useState<BookSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');


  useEffect(() => {
    setSummary(null);
    setError('');
  }, [books]);

  async function handleCalculate() {
    if (loading) return;
    setLoading(true);
    setError('');
    try {
      const result = await getBookSummary(books);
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
        <h3 style={{ margin: 0 }}>Сводка по библиотеке</h3>
        <button
          type="button"
          className="btn-add"
          disabled={loading}
          onClick={handleCalculate}
        >
          {loading ? 'Расчёт...' : 'Рассчитать'}
        </button>
      </div>

      {loading && <p role="status" style={{ margin: 0 }}>Выполняем расчёт на сервере...</p>}

      {error && (
        <p className="error-alert" role="alert" style={{ margin: 0 }}>
          {error}
        </p>
      )}

      {!loading && !error && !summary && (
        <p style={{ margin: 0, color: '#666' }}>
          Нажмите «Рассчитать», чтобы получить статистику по текущему списку книг.
        </p>
      )}

      {!loading && !error && summary && (
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
          <span><strong>Всего книг в выборке:</strong> {summary.total}</span>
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

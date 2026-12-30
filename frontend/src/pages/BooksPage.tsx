import { Link } from 'react-router';
import { BookCard } from '../components/BookCard';
import { BookFiltersForm } from '../components/BookFiltersForm';
import { BookSummaryCard } from '../components/BookSummaryCard';
import { useGenres } from '../hooks/useGenres';
import { emptyBookFilters } from '../services/books';
import type { BookFilters } from '../services/books';
import type { Book } from '../types/book';

type BooksPageProps = {
  books: Book[];
  accessToken: string;
  filters: BookFilters;
  onApplyFilters: (filters: BookFilters) => void;
  loading: boolean;
  error: string;
  onRetry: () => void;
};

export function BooksPage({
  books,
  accessToken,
  filters,
  onApplyFilters,
  loading,
  error,
  onRetry,
}: BooksPageProps) {
  const { load } = useGenres();
  const genres = load.status === 'success' ? load.data : [];

  const hasFilters =
    filters.query !== '' ||
    filters.status !== 'all' ||
    filters.genreId !== 'all';

  return (
    <section className="books-section">
      <div className="page-header">
        <h2>Мои книги</h2>
        <Link to="/books/new" className="btn-add">Добавить книгу</Link>
      </div>

      <BookFiltersForm
        value={filters}
        genres={genres}
        pending={loading}
        onApply={onApplyFilters}
      />

      {!loading && !error && (
        <BookSummaryCard
          books={books}
          accessToken={accessToken}
          statusFilter={filters.status}
        />
      )}

      {loading ? (
        <p role="status">Загружаем ваши книги...</p>
      ) : error ? (
        <div className="empty-state">
          <p className="error-alert" role="alert">{error}</p>
          <button type="button" className="btn-add" onClick={onRetry}>
            Повторить загрузку
          </button>
        </div>
      ) : books.length === 0 ? (
        hasFilters ? (
          <div className="empty-state">
            <p>По выбранным фильтрам совпадений не найдено.</p>
            <button
              type="button"
              className="back-link"
              onClick={() => onApplyFilters(emptyBookFilters)}
            >
              Сбросить фильтры
            </button>
          </div>
        ) : (
          <div className="empty-state">
            <p>На полке пока нет книг.</p>
            <p className="hint">Нажмите «Добавить книгу», чтобы внести первое произведение.</p>
          </div>
        )
      ) : (
        <div className="book-list">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </section>
  );
}

import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router';
import type { Book } from '../types/book';

type BookDetailsPageProps = {
  books: Book[];
  loading: boolean;
  onDelete: (id: string) => Promise<void>;
};

export function BookDetailsPage({ books, loading, onDelete }: BookDetailsPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const book = books.find((item) => item.id === id);

  if (loading && !book) {
    return <p role="status">Загружаем книгу...</p>;
  }

  if (!book) {
    return (
      <section className="empty-state">
        <h1>Книга не найдена</h1>
        <p>Записи с идентификатором "{id}" не существует в вашей библиотеке.</p>
        <Link to="/books" className="back-link">← Вернуться к списку книг</Link>
      </section>
    );
  }

  async function handleDelete() {
    if (!book || deleting) return;
    if (!window.confirm(`Вы действительно хотите удалить книгу «${book.title}»?`)) {
      return;
    }

    setDeleting(true);
    setDeleteError('');
    try {
      await onDelete(book.id);
      navigate('/books', { replace: true });
    } catch (err: unknown) {
      setDeleteError(
        err instanceof Error ? err.message : 'Не удалось удалить книгу.'
      );
      setDeleting(false);
    }
  }

  return (
    <section className="book-details">
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 style={{ margin: 0 }}>{book.title}</h1>
        <div className="action-buttons">
          <Link to={`/books/${book.id}/edit`} className="btn-edit-link">
            Редактировать
          </Link>
          <button
            type="button"
            className="btn-delete"
            disabled={deleting}
            onClick={handleDelete}
          >
            {deleting ? 'Удаление...' : 'Удалить'}
          </button>
        </div>
      </div>

      {deleteError && (
        <p className="error-alert" role="alert" style={{ marginBottom: '16px' }}>
          {deleteError}
        </p>
      )}

      <div className="details-grid">
        <p><strong>Автор:</strong> {book.author}</p>
        <p><strong>Жанр:</strong> {book.genreName}</p>
        <p><strong>Оценка:</strong> {book.rating > 0 ? `${book.rating}/5 ⭐` : 'Без оценки'}</p>
        <p><strong>Дата добавления:</strong> {book.createdAt}</p>
      </div>

      <div className="book-notes">
        <h3>Мои заметки и впечатления:</h3>
        <p style={{ whiteSpace: 'pre-wrap' }}>{book.notes || 'Заметок пока нет.'}</p>
      </div>

      <Link to="/books" className="back-link">← К списку книг</Link>
    </section>
  );
}


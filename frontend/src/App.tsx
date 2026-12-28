import { useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import { AppLayout } from './app/AppLayout';
import { RequireAuth } from './components/RequireAuth';
import { AuthPage } from './pages/AuthPage';
import { BooksPage } from './pages/BooksPage';
import { BookDetailsPage } from './pages/BookDetailsPage';
import { NewBookPage } from './pages/NewBookPage';
import { EditBookPage } from './pages/EditBookPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { useAuth } from './hooks/useAuth';
import {
  getBooks,
  createBook as createBookApi,
  updateBook as updateBookApi,
  deleteBook as deleteBookApi,
} from './services/books';
import type { Book, BookDraft } from './types/book';
import './App.css';

export default function App() {
  const auth = useAuth();
  const userId = auth.status === 'authenticated' ? auth.session.user.id : null;

  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState('');

  const loadBooks = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    setLoadError('');
    try {
      const data = await getBooks();
      setBooks(data);
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error ? err.message : 'Не удалось загрузить список книг.'
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setBooks([]);
      setLoading(false);
      setLoadError('');
      return;
    }

    setBooks([]);
    void loadBooks();
  }, [userId, loadBooks]);

  async function handleCreateBook(draft: BookDraft): Promise<string> {
    const created = await createBookApi(draft);
    await loadBooks();
    return created.id;
  }

  async function handleUpdateBook(id: string, draft: BookDraft): Promise<void> {
    await updateBookApi(id, draft);
    await loadBooks();
  }

  async function handleDeleteBook(id: string): Promise<void> {
    await deleteBookApi(id);
    await loadBooks();
  }

  return (
    <Routes>
      <Route element={<AppLayout auth={auth} />}>
        <Route index element={<Navigate to="/books" replace />} />
        <Route path="auth" element={<AuthPage auth={auth} />} />

        <Route element={<RequireAuth auth={auth} />}>
          <Route
            path="books"
            element={
              <BooksPage
                books={books}
                loading={loading}
                error={loadError}
                onRetry={loadBooks}
              />
            }
          />
          <Route
            path="books/new"
            element={<NewBookPage onCreate={handleCreateBook} />}
          />
          <Route
            path="books/:id"
            element={
              <BookDetailsPage
                books={books}
                loading={loading}
                onDelete={handleDeleteBook}
              />
            }
          />
          <Route
            path="books/:id/edit"
            element={
              <EditBookPage
                books={books}
                loading={loading}
                onUpdate={handleUpdateBook}
              />
            }
          />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

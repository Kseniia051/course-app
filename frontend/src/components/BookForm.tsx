import { useState } from 'react';
import type { FormEvent } from 'react';
import type { BookDraft } from '../types/book';
import { useGenres } from '../hooks/useGenres';

type BookFormProps = {
  initialValues: BookDraft;
  onSave: (draft: BookDraft) => Promise<void>;
  onCancel: () => void;
};

export function BookForm(props: BookFormProps) {
  const [draft, setDraft] = useState<BookDraft>(() => ({ ...props.initialValues }));
  const [error, setError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [pending, setPending] = useState(false);

  const { load, retry } = useGenres();
  const genres = load.status === 'success' ? load.data : [];
  const selectedGenreExists = genres.some((genre) => genre.id === draft.genre);
  const canSave = load.status === 'success' && selectedGenreExists && !pending;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    if (load.status !== 'success' || !selectedGenreExists) {
      setError('Дождитесь справочника и выберите доступный жанр.');
      return;
    }

    const title = draft.title.trim();
    const author = draft.author.trim();
    const genre = draft.genre.trim();

    if (title.length < 3 || title.length > 100) {
      setError('Название книги должно содержать от 3 до 100 символов.');
      return;
    }
    if (!author) {
      setError('Укажите автора книги.');
      return;
    }
    if (!genre) {
      setError('Укажите жанр книги.');
      return;
    }

    if (draft.status === 'completed' && (draft.rating < 1 || draft.rating > 5)) {
      setError('Для прочитанной книги необходимо выставить оценку от 1 до 5 ⭐.');
      return;
    }

    setError('');
    setSubmitError('');
    setPending(true);

    try {
      await props.onSave({ ...draft, title, author, genre });
    } catch (err: unknown) {
      setSubmitError(
        err instanceof Error ? err.message : 'Не удалось сохранить запись.'
      );
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="book-form">
      <div className="form-group">
        <label htmlFor="book-title">Название книги *</label>
        <input
          id="book-title"
          type="text"
          value={draft.title}
          disabled={pending}
          required
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="book-author">Автор *</label>
        <input
          id="book-author"
          type="text"
          value={draft.author}
          disabled={pending}
          required
          onChange={(e) => setDraft({ ...draft, author: e.target.value })}
        />
      </div>

      <div className="form-group">
        <label htmlFor="book-genre">Жанр *</label>
        <select
          id="book-genre"
          value={draft.genre}
          required
          disabled={load.status !== 'success' || genres.length === 0 || pending}
          onChange={(e) => setDraft({ ...draft, genre: e.target.value })}
        >
          <option value="">Выберите жанр</option>
          {draft.genre !== '' && !selectedGenreExists && (
            <option value={draft.genre} disabled>
              Текущий код: {draft.genre} — выберите доступный жанр
            </option>
          )}
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>

        {load.status === 'loading' && <p role="status">Загружаем жанры…</p>}

        {load.status === 'error' && (
          <div>
            <p className="error-alert" role="alert">{load.message}</p>
            <button type="button" className="btn-cancel" onClick={retry} disabled={pending}>
              Повторить
            </button>
          </div>
        )}

        {load.status === 'success' && genres.length === 0 && (
          <div>
            <p role="status">Жанров пока нет. Сохранение недоступно.</p>
            <button type="button" className="btn-cancel" onClick={retry} disabled={pending}>
              Повторить
            </button>
          </div>
        )}

        {load.status === 'success' &&
          genres.length > 0 &&
          draft.genre !== '' &&
          !selectedGenreExists && (
            <p className="error-alert" role="alert">
              Выбранный ранее жанр недоступен. Выберите другой вариант.
            </p>
          )}

        {load.status === 'success' && (
          <button
            type="button"
            className="btn-cancel"
            onClick={retry}
            disabled={pending}
          >
            Обновить справочник
          </button>
        )}
      </div>

      <div className="form-group">
        <label htmlFor="book-status">Статус чтения</label>
        <select
          id="book-status"
          value={draft.status}
          disabled={pending}
          onChange={(e) =>
            setDraft({ ...draft, status: e.target.value as BookDraft['status'] })
          }
        >
          <option value="to_read">Хочу прочитать</option>
          <option value="reading">Читаю сейчас</option>
          <option value="completed">Прочитано</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="book-rating">Оценка (1-5 ⭐)</label>
        <select
          id="book-rating"
          value={draft.rating}
          disabled={pending}
          onChange={(e) => setDraft({ ...draft, rating: Number(e.target.value) })}
        >
          <option value={0}>Без оценки</option>
          <option value={1}>1 — Ужасно</option>
          <option value={2}>2 — Плохо</option>
          <option value={3}>3 — Нормально</option>
          <option value={4}>4 — Хорошо</option>
          <option value={5}>5 — Шедевр</option>
        </select>
      </div>

      <div className="form-group">
        <label htmlFor="book-notes">Личные заметки и впечатления</label>
        <textarea
          id="book-notes"
          value={draft.notes}
          disabled={pending}
          rows={4}
          onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
        />
      </div>

      {error && <p className="error-alert" role="alert">{error}</p>}
      {submitError && <p className="error-alert" role="alert">{submitError}</p>}

      <div className="form-actions">
        <button type="submit" className="btn-save" disabled={!canSave}>
          {pending ? 'Сохранение...' : 'Сохранить'}
        </button>
        <button
          type="button"
          className="btn-cancel"
          disabled={pending}
          onClick={props.onCancel}
        >
          Отмена
        </button>
      </div>
    </form>
  );
}

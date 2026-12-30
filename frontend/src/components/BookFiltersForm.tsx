import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { emptyBookFilters } from '../services/books';
import type { BookFilters } from '../services/books';
import type { Genre } from '../types/genre';

type BookFiltersFormProps = {
  value: BookFilters;
  genres: Genre[];
  pending: boolean;
  onApply: (filters: BookFilters) => void;
};

export function BookFiltersForm({
  value,
  genres,
  pending,
  onApply,
}: BookFiltersFormProps) {
  const [draft, setDraft] = useState<BookFilters>(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onApply({ ...draft, query: draft.query.trim() });
  }

  function handleReset() {
    setDraft(emptyBookFilters);
    onApply(emptyBookFilters);
  }

  return (
    <form onSubmit={handleSubmit} className="filter-panel" style={{ flexWrap: 'wrap', gap: '12px' }}>
      <div>
        <label htmlFor="filter-query">Поиск по названию: </label>
        <input
          id="filter-query"
          type="text"
          maxLength={100}
          placeholder="Введите часть названия..."
          value={draft.query}
          disabled={pending}
          onChange={(e) => setDraft({ ...draft, query: e.target.value })}
        />
      </div>

      <div>
        <label htmlFor="filter-status">Статус: </label>
        <select
          id="filter-status"
          value={draft.status}
          disabled={pending}
          onChange={(e) =>
            setDraft({ ...draft, status: e.target.value as BookFilters['status'] })
          }
        >
          <option value="all">Все статусы</option>
          <option value="to_read">Хочу прочитать</option>
          <option value="reading">Читаю сейчас</option>
          <option value="completed">Прочитано</option>
        </select>
      </div>

      <div>
        <label htmlFor="filter-genre">Жанр: </label>
        <select
          id="filter-genre"
          value={draft.genreId}
          disabled={pending}
          onChange={(e) => setDraft({ ...draft, genreId: e.target.value })}
        >
          <option value="all">Все жанры</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {genre.name}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
        <button type="submit" className="btn-add" disabled={pending}>
          {pending ? 'Поиск...' : 'Применить'}
        </button>
        <button
          type="button"
          className="btn-reset"
          disabled={pending}
          onClick={handleReset}
        >
          Сбросить
        </button>
      </div>
    </form>
  );
}

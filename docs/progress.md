# Личная библиотека (React + TypeScript + Supabase)

Учебное одностраничное веб-приложение (SPA) для ведения персональной книжной полки с отметками о статусе чтения, оценками и личными заметками.

## Схема данных и безопасность (Supabase / PostgreSQL)

В облачной базе данных Supabase развёрнуты две связанные таблицы (миграция `supabase/migrations/202612140602_initial_schema.sql`, начальные данные `supabase/seed.sql`):

* **`public.genres` (публичный справочник):** хранит `id` (Primary Key) и `name` (уникальное отображаемое название). Доступен клиентским ролям `anon` и `authenticated` только для чтения (`SELECT`) через `GRANT` и политику RLS.
* **`public.books` (личная таблица записей):** хранит `id`, `owner_id` (FK на `auth.users`), `genre_id` (FK на `public.genres`), `title`, `author`, `status`, `rating`, `notes`, `created_at` и предметные ограничения `CHECK`. Включён RLS, все клиентские права отозваны до подключения авторизации в ЛР 6.

## Хранение данных во фронтенде

* **Справочник жанров (ЛР 5):** загружается из таблицы `genres` базы данных Supabase через клиент `@supabase/supabase-js` (`frontend/src/services/genres.ts`). В форме создания и редактирования книги доступна кнопка «Обновить справочник» без сброса черновика.
* **Основные записи (книги):** временно хранятся в оперативной памяти приложения (в состоянии компонента `App`). При перезагрузке страницы (`F5`) восстанавливается демонстрационный набор из `frontend/src/data/books.ts`.

## Настройка окружения

Для локального запуска создайте файл `frontend/.env.local` по образцу `frontend/.env.example` и укажите настройки вашего проекта Supabase:

* `VITE_SUPABASE_URL` — адрес проекта Supabase (`https://<project-id>.supabase.co`).
* `VITE_SUPABASE_PUBLISHABLE_KEY` — публичный ключ проекта (`sb_publishable_...`).

*(Секретные ключи `secret` / `service_role` и пароль БД во фронтенде и репозитории не используются.)*

## Структура проекта

* `supabase/migrations/` — SQL-миграция создания таблиц, ограничений и политик RLS.
* `supabase/seed.sql` — воспроизводимое заполнение справочника жанров (`UPSERT`).
* `frontend/src/lib/supabase.ts` — инициализация единого клиента Supabase с проверкой переменных окружения.
* `frontend/src/services/genres.ts` — загрузка и валидация справочника жанров из Supabase.
* `frontend/src/hooks/useGenres.ts` — хук управления состояниями загрузки (`loading`, `error`, `success`), отменой запросов (`AbortController`) и повторной попыткой.
* `frontend/src/components/BookForm.tsx` — форма создания и редактирования книги с выбором жанра и обновлением справочника.

## Запуск и сборка

```bash
cd frontend
npm ci
npm run dev
```

Проверка продакшн-сборки:

```bash
npm run build
npm run preview
```

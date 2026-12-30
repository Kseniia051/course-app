# Контракт API (Лабораторная работа 9)

Базовый URL локального сервера: `http://localhost:3000` (настраивается через `PORT` и `VITE_API_BASE_URL`).
Все защищённые маршруты требуют заголовок `Authorization: Bearer <access_token>`. Временный маршрут `POST /api/summary/:kind` из ЛР 8 удалён.

## 1. Проверка работоспособности сервиса (публичный)
- **Метод и путь:** `GET /api/health`
- **Вход:** заголовок авторизации не требуется, тело запроса отсутствует.
- **Успешный ответ (`200 OK`):**
  ```json
  { "status": "ok" }
  ```

## 2. Создание новой книги (`React → Node → Supabase`)
- **Метод и путь:** `POST /api/books`
- **Заголовки:**
  - `Content-Type: application/json`
  - `Authorization: Bearer <access_token>`
- **Тело запроса (`JSON`):**
  ```json
  {
    "title": "Дюна",
    "author": "Фрэнк Герберт",
    "genre": "sci-fi",
    "status": "completed",
    "rating": 5,
    "notes": "Классика научной фантастики"
  }
  ```
  *(Поле `owner_id` не принимается во входном теле и назначается на сервере из проверенного `user.id`).*
- **Успешный ответ (`201 Created`):**
  ```json
  {
    "data": {
      "id": "uuid",
      "owner_id": "uuid",
      "genre_id": "sci-fi",
      "title": "Дюна",
      "author": "Фрэнк Герберт",
      "status": "completed",
      "rating": 5,
      "notes": "Классика научной фантастики",
      "created_at": "2026-12-30T08:00:00Z",
      "genres": { "id": "sci-fi", "name": "Научная фантастика" }
    }
  }
  ```

## 3. Получение личной сводки напрямую из БД (`React → Node → Supabase`)
- **Метод и путь:** `GET /api/summary` (необязательный query-параметр `?status=all|to_read|reading|completed`)
- **Заголовки:** `Authorization: Bearer <access_token>`
- **Успешный ответ (`200 OK`):**
  ```json
  {
    "data": {
      "total": 4,
      "completed": 2,
      "averageRating": 4.5
    }
  }
  ```

## Общий формат ошибок API
- `400 Bad Request` (`VALIDATION_ERROR`) — неверный JSON, ошибка валидации полей, попытка передать `owner_id`, недопустимый `status` или нарушение ограничений БД.
- `401 Unauthorized` (`UNAUTHORIZED`) — отсутствует заголовок `Authorization: Bearer ...` либо токен недействителен / истёк.
- `403 Forbidden` (`FORBIDDEN`) — нарушение политик доступа RLS.
- `404 Not Found` (`NOT_FOUND`) — неизвестный маршрут.
- `409 Conflict` (`CONFLICT`) — конфликт уникальности в БД.
- `500 Internal Server Error` (`INTERNAL_ERROR`) — непредвиденная внутренняя ошибка сервера.

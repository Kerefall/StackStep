# StackStep

Бесплатная платформа с курсами по Go, JavaScript и SQL: теория, квизы и задачи, код которых запускается прямо в браузере.

Архитектура, API и формат уроков описаны в [docs/SPEC.md](docs/SPEC.md).

## Деплой на Vercel

Настройки лежат в `vercel.json`: два сервиса (сайт из `frontend/` и Go API из `backend/`), регион `fra1`.

1. Создайте PostgreSQL (например, в Neon, регион Франкфурт).
2. Импортируйте репозиторий в Vercel. Root Directory — корень репозитория.
3. В Settings → Environment Variables задайте только для окружения **Production**:
   - `DATABASE_URL` — строка подключения к PostgreSQL;
   - `ADMIN_EMAIL` и `ADMIN_PASSWORD` (от 8 до 72 байт) — учётная запись админа, задаются вместе.
4. Оставьте включённой настройку «Automatically expose System Environment Variables»: сервер и сборка читают `VERCEL` и `VERCEL_ENV`.

Production-сборка сама применяет миграции, создаёт админа и загружает курсы в БД. Preview-деплои БД не трогают, и без `DATABASE_URL` API в них не работает.

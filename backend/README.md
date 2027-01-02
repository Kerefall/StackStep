# Бэкенд StackStep

Go 1.25, стандартный `net/http`, `pgx/v5`, PostgreSQL. Контракт API и список переменных окружения — в [docs/SPEC.md](../docs/SPEC.md).

## Запуск

Все команды — из каталога `backend/`. PostgreSQL ставить не нужно: `devdb` скачает его при первом запуске (нужен интернет) и хранит данные в `backend/tmp/devdb`.

```sh
go run ./cmd/devdb          # первый терминал, остановка — Ctrl+C
```

```sh
# второй терминал
export DATABASE_URL='postgres://stackstep:stackstep@127.0.0.1:54329/stackstep?sslmode=disable'
export ADMIN_EMAIL=admin@example.com ADMIN_PASSWORD='придумайте-свой'
go run ./cmd/server         # http://localhost:8080
```

Миграции применяются при старте. Курсы из `../content` загружаются сразу после него в фоне; курс с ошибкой пропускается, причина видна в журнале.

Фронтенд раздаётся из `../frontend/dist`, если он собран. Для разработки удобнее `npm run dev` в `frontend/`: он проксирует `/api` на порт 8080.

Начать с пустой БД: остановите `devdb` и удалите `backend/tmp/devdb`.

## ИИ-помощник

Необязателен. Включается, если задан хотя бы один ключ: `GEMINI_API_KEY` (Google Gemini) или `GROQ_API_KEY` (Groq); сначала спрашивается Gemini. Без ключей остальной сайт работает как обычно. На Vercel ключи добавляются в Environment Variables.

## Тесты

```sh
go vet ./...
go test -race ./...
```

Тесты сами поднимают временный PostgreSQL. Первый запуск скачивает его в `~/.embedded-postgres-go`.

## Устройство

| Каталог | Что |
|---|---|
| `cmd/server` | Точка входа |
| `cmd/devdb` | Локальный PostgreSQL |
| `internal/config` | Переменные окружения |
| `internal/assistant` | ИИ-помощник: модели и запросы к ним |
| `internal/content` | Чтение и проверка курсов |
| `internal/store` | SQL, миграции, загрузка курсов в БД |
| `internal/httpapi` | API, сессии, лимиты, статика |
| `internal/testdb` | PostgreSQL для тестов |

Новая миграция — следующий по номеру файл в `internal/store/migrations/`. Применённые файлы не меняются.

## Полезно знать

- Изменяющим запросам нужен заголовок `Origin`, совпадающий с хостом: `curl -H 'Origin: http://localhost:8080' ...`.
- Любая правка курса в админке ставит `edited=true`, и файлы его больше не обновляют. Чтобы вернуть курс к файлам, отправьте `PATCH /api/admin/courses/{id}` с `{"edited": false}` и перезапустите сервер.
- Удалённый в админке курс не возвращается. Отменить это можно, удалив строку из таблицы `deleted_content`.
- Пароль существующего админа при перезапуске не меняется. Если `ADMIN_EMAIL` принадлежит обычному аккаунту, он становится админом с паролем `ADMIN_PASSWORD`, а его сессии завершаются.

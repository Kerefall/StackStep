# StackStep — спецификация v1

Бесплатная платформа курсов (Go, JavaScript, SQL) в духе Stepik. Интерфейс и материалы — на русском.
Этот файл — контракт между бэкендом, фронтендом и контентом. Меняете контракт — меняйте файл.

## Структура

| Путь | Что |
|---|---|
| `backend/` | Go 1.25, `net/http`, `pgx/v5`, PostgreSQL. Отдаёт API и собранный фронтенд |
| `frontend/` | React + TypeScript + Vite |
| `content/<go\|js\|sql>/` | Курсы в файлах, ими заполняется БД |
| `tools/validate-content.mjs` | Проверка формата и запуск всех эталонных решений |

Прод: один Docker-контейнер на Render (free) + Neon PostgreSQL. Один origin, CORS не нужен.
Код учеников выполняется только в браузере. Сервер никогда его не запускает.

## Формат контента

`content/<dir>/course.json`:

```json
{
  "slug": "go", "title": "...", "description": "...", "language": "go|js|sql", "level": "...",
  "modules": [{ "slug": "basics", "title": "...", "lessons": ["hello-world"] }]
}
```

`content/<dir>/lessons/<lesson-slug>/lesson.json`:

```json
{
  "title": "...", "summary": "одно предложение", "minutes": 15,
  "steps": [
    { "key": "intro", "type": "theory", "title": "...", "file": "intro.md" },
    { "key": "check", "type": "quiz", "title": "...", "question": "markdown", "multiple": false,
      "options": [{ "text": "markdown", "correct": true, "explanation": "почему" }] },
    { "key": "sum", "type": "code", "title": "...", "file": "sum.md",
      "starter": "sum.start.go", "solution": "sum.solution.go",
      "hints": ["..."], "check": { } }
  ]
}
```

Slug и key: `[a-z0-9-]+`. Slug урока уникален в курсе, key шага — в уроке. Slug урока = имя папки.
Markdown — GFM без HTML и без картинок. Заголовок шага не повторяется в тексте, разделы начинаются с `##`.

### `check` для задач

1. **stdout** (go, js): запуск программы на каждый тест, сравнение stdout. Перед сравнением `\r\n`→`\n`, у каждой строки срезаются пробелы справа, срезаются пустые строки в конце.
   `{ "kind": "stdout", "tests": [{ "name": "...", "stdin": "2 3\n", "expected": "5\n" }] }` — `stdin` только для go.
2. **harness** (go, js): `{ "kind": "harness", "file": "sum.test.go" }`.
   - go: файл ученика — `package main` **без** `main()`. Файл проверки — второй файл того же пакета, содержит `main()` и печатает строки `##PASS <имя>` либо `##FAIL <имя>: <причина>`.
   - js: тестовый код выполняется после кода ученика в той же области видимости и вызывает `await test("имя", async () => {...})`, `assert(cond, msg)`, `assertEqual(actual, expected, msg)` (глубокое сравнение). Всё исполняется как тело async-функции, `import`/`export` нет.
   - Задача решена, если процесс завершился без ошибки, есть хотя бы один PASS и ни одного FAIL. Остальной stdout показывается как вывод программы.
3. **sql** (SQLite): `{ "kind": "sql", "setup": "shop.sql", "ordered": false, "verify": "SELECT ..." }`.
   `setup` — путь к файлу относительно папки урока (разрешено `../../shared/x.sql`). На двух чистых БД выполняется setup и затем решение ученика / эталон. Сравнивается результат последнего запроса, вернувшего столбцы; если задан `verify` — результат `verify` после выполнения. Сравниваются число столбцов и строки (числа с точностью 1e-6); имена столбцов не сравниваются; порядок строк важен только при `ordered: true`.

В БД и API пути к файлам заменены содержимым. Поля `data` шага:
- theory: `{ markdown }`
- quiz: `{ question, multiple, options:[{text, correct, explanation}] }`
- code: `{ statement, language, starter, solution, hints:[], check }`, где в `check` вместо `file` поле `code`, а `setup` — сам SQL.

Проверка происходит на клиенте, поэтому решения и ответы отдаются через API. Это осознанное решение: рейтингов и сертификатов нет.

## Модель данных

`users`, `sessions`, `password_resets`, `courses`, `modules`, `lessons` (с `course_id`), `steps` (`data jsonb`), `progress`.
`progress` ссылается на шаг по `(user_id, course_slug, lesson_slug, step_key)` без FK на шаг: прогресс переживает обновление контента.

Загрузка контента при старте (в транзакции под advisory lock): нет курса — вставить; курс есть, не менялся через админку (`edited=false`) и изменился хеш — обновить с сохранением id по slug/key и удалить лишнее; `edited=true` — не трогать. Любая правка в админке ставит `edited=true`. Удалённый через админку курс не должен воскресать при перезапуске.

## API

JSON, camelCase. Ошибка: `{ "error": { "code": "...", "message": "по-русски" } }`. Время — RFC 3339.

| Метод и путь | Тело → ответ |
|---|---|
| `GET /api/health` | `{status:"ok"}` (с проверкой БД) |
| `GET /api/me` | `{user: User\|null}`; `User={id,email,name,role:"student"\|"admin"}` |
| `POST /api/auth/register` | `{email,name,password}` → `{user}` |
| `POST /api/auth/login` | `{email,password}` → `{user}` |
| `POST /api/auth/logout` | → 204 |
| `POST /api/auth/reset` | `{token,password}` → 204, завершает все сессии |
| `GET /api/courses` | `{courses:[{slug,title,description,language,level,lessonCount,stepCount}]}` |
| `GET /api/courses/{course}` | `{course:{...,modules:[{slug,title,lessons:[{slug,title,summary,minutes,steps:[{key,type,title}]}]}]}}` |
| `GET /api/courses/{course}/lessons/{lesson}` | `{course:{slug,title,language}, module:{slug,title}, lesson:{slug,title,summary,minutes,steps:[{key,type,title,data}]}, prev:{slug,title}\|null, next:{slug,title}\|null}` |
| `GET /api/progress` | `{items:[{course,lesson,step,completed,code,updatedAt}]}` |
| `PUT /api/progress/{course}/{lesson}/{step}` | `{completed?,code?}` → `{item}`; `completed` не сбрасывается из true в false; `code` ≤ 64 КБ |
| `POST /api/progress/merge` | `{items:[{course,lesson,step,completed,code,updatedAt}]}` → `{items}` (весь прогресс); completed = OR, код новее побеждает; до 2000 элементов |

Админ (`role=admin`, иначе 401/403):

| Метод и путь | Тело → ответ |
|---|---|
| `GET /api/admin/stats` | `{users,activeUsers7d,completedSteps,courses:[{slug,title,learners,completedSteps}]}` |
| `GET /api/admin/users?q=&limit=&offset=` | `{users:[{id,email,name,role,createdAt,completedSteps}],total}` |
| `POST /api/admin/users/{id}/reset-link` | `{path:"/reset?token=...",expiresAt}` — одноразовая, 24 часа |
| `GET /api/admin/courses` | `{courses:[AdminCourse]}`, включая черновики |
| `POST /api/admin/courses` | `{slug,title,description,language,level}` → `{course}`, черновик |
| `GET /api/admin/courses/{id}` | `{course: AdminCourse + modules:[{id,slug,title,lessons:[{id,slug,title,summary,minutes,stepCount}]}]}` |
| `PATCH` / `DELETE /api/admin/courses/{id}` | любые поля AdminCourse, кроме id → `{course}` / 204 |
| `POST /api/admin/courses/{id}/modules` | `{slug,title}` → `{module}` |
| `PATCH` / `DELETE /api/admin/modules/{id}` | `{slug?,title?}` → `{module}` / 204 |
| `POST /api/admin/modules/{id}/lessons` | `{slug,title,summary,minutes}` → `{lesson}` |
| `GET /api/admin/lessons/{id}` | `{lesson:{id,moduleId,courseId,slug,title,summary,minutes,language,steps:[{key,type,title,data}]}}` |
| `PATCH` / `DELETE /api/admin/lessons/{id}` | `{slug?,title?,summary?,minutes?,moduleId?}` → `{lesson}` / 204 |
| `PUT /api/admin/lessons/{id}/steps` | `{steps:[{key,type,title,data}]}` — полная замена → `{lesson}` |
| `PUT /api/admin/courses/order`, `/courses/{id}/modules/order`, `/modules/{id}/lessons/order` | `{ids:[...]}` → 204 |

`AdminCourse={id,slug,title,description,language,level,published,edited,lessonCount,stepCount}`.

## Безопасность

- Пароль 8–72 байта, bcrypt (cost 12). Сессия — случайные 32 байта в cookie `HttpOnly; SameSite=Lax; Path=/`, `Secure` в проде, 30 дней; в БД только SHA-256. Токены сброса — так же.
- Изменяющие запросы: `Content-Type: application/json` (если есть тело) и `Origin` совпадает с хостом.
- Ограничение частоты на auth-эндпоинты по IP и email. Одинаковые ответы и время для «нет пользователя» и «неверный пароль».
- CSP без inline-скриптов; разрешены `'wasm-unsafe-eval'` и `worker-src 'self' blob:`. HTML в Markdown не исполняется.
- Код ученика — только в Web Worker с таймаутом и `terminate()`; сеть внутри отключена.
- Первый админ создаётся при старте из `ADMIN_EMAIL` + `ADMIN_PASSWORD`. Через регистрацию роль админа получить нельзя.
- Писем платформа не шлёт: email не подтверждается, ссылку сброса пароля выдаёт админ.

## Окружение сервера

`PORT` (8080), `DATABASE_URL`, `APP_ENV` (`development|production`), `STATIC_DIR` (`../frontend/dist`), `CONTENT_DIR` (`../content`), `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

## Запуск Go в браузере

Настоящие `cmd/compile` и `cmd/link`, собранные под `js/wasm`, плюс архивы пакетов. Ассеты не коммитятся, собираются скриптом `frontend/scripts/build-go-toolchain.sh` в `frontend/public/go-toolchain/<hash>/`, отдаются с `immutable` и gzip. Около 18 МБ сжатыми, грузятся только по первому запуску Go.

Доступные пакеты: `fmt strings strconv errors sort math math/rand os bufio bytes time sync sync/atomic context unicode unicode/utf8 slices maps cmp encoding/json regexp io testing reflect container/heap container/list` и их зависимости. `net/http` в задачах недоступен, его можно объяснять в теории.

JavaScript: Web Worker, DOM нет. SQL: `sql.js` (SQLite в WASM).

## Дизайн

Тёмный, в духе редактора кода; есть светлая тема. Удобное чтение важнее украшений. Мобильная версия обязательна, WCAG AA.

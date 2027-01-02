# StackStep — спецификация v1

Бесплатная платформа курсов (Go, JavaScript, SQL, Git, Python, React, C#) в духе Stepik. Интерфейс и материалы — на русском.
Этот файл — контракт между бэкендом, фронтендом и контентом. Меняете контракт — меняйте файл.

## Структура

| Путь | Что |
|---|---|
| `backend/` | Go 1.26, `net/http`, `pgx/v5`, PostgreSQL. Отдаёт API и собранный фронтенд |
| `frontend/` | React + TypeScript + Vite |
| `content/<go\|js\|sql\|git\|python\|react\|csharp>/` | Курсы в файлах, ими заполняется БД |
| `tools/validate-content.mjs` | Проверка формата и запуск всех эталонных решений |

Прод: один Docker-контейнер на Render (free) + Neon PostgreSQL. Один origin, CORS не нужен.
Код учеников выполняется только в браузере. Сервер никогда его не запускает.

## Формат контента

`content/<dir>/course.json`:

```json
{
  "slug": "go", "title": "...", "description": "...", "language": "go|js|sql|git|python|react|csharp", "level": "...",
  "modules": [{ "slug": "basics", "title": "...", "lessons": ["hello-world"] }]
}
```

`content/<dir>/lessons/<lesson-slug>/lesson.json`:

```json
{
  "title": "...", "summary": "одно предложение", "minutes": 6,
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

Языки `git`, `python`, `react`, `csharp` проверяют модули `tools/checkers/<language>.mjs`.

### Размер уроков

Уроки короткие: учиться должно быть легко, а прогресс — ощутимым.

- Один урок — одна мысль, 4–8 минут (максимум 10). Большая тема — это модуль из 4–8 коротких уроков, а не длинный урок.
- 2–5 шагов (максимум 6). Шаг теории — обычно 80–180 слов без кода (максимум 250) и один пример. После теории сразу практика: квиз или задача.
- Первая задача по новой теме решается в несколько строк, сложность растёт маленькими шагами. В конце модуля — урок-практика, где темы соединяются.
- Название урока говорит, что человек сможет сделать или поймёт.
- Короче — не значит поверхностнее: глубина и покрытие тем сохраняются за счёт числа уроков.

### `check` для задач

1. **stdout** (go, js): запуск программы на каждый тест, сравнение stdout. Перед сравнением `\r\n`→`\n`, у каждой строки срезаются пробелы справа, срезаются пустые строки в конце.
   `{ "kind": "stdout", "tests": [{ "name": "...", "stdin": "2 3\n", "expected": "5\n" }] }` — `stdin` только для go.
2. **harness** (go, js): `{ "kind": "harness", "file": "sum.test.go" }`.
   - go: файл ученика — `package main` **без** `main()`. Файл проверки — второй файл того же пакета, содержит `main()` и печатает строки `##PASS <имя>` либо `##FAIL <имя>: <причина>`.
   - js: тестовый код выполняется после кода ученика в той же области видимости и вызывает `await test("имя", async () => {...})`, `assert(cond, msg)`, `assertEqual(actual, expected, msg)` (глубокое сравнение). Всё исполняется как тело async-функции, `import`/`export` нет.
   - Задача решена, если процесс завершился без ошибки, есть хотя бы один PASS и ни одного FAIL. Остальной stdout показывается как вывод программы.
3. **sql** (SQLite): `{ "kind": "sql", "setup": "shop.sql", "ordered": false, "verify": "SELECT ..." }`.
   `setup` — путь к файлу относительно папки урока (разрешено `../../shared/x.sql`). На двух чистых БД выполняется setup и затем решение ученика / эталон. Сравнивается результат последнего запроса, вернувшего столбцы; если задан `verify` — результат `verify` после выполнения. Сравниваются число столбцов и строки (числа с точностью 1e-6); имена столбцов не сравниваются; порядок строк важен только при `ordered: true`.

4. **python**: `stdout` (со `stdin`) и `harness`. Тестовый код выполняется после кода ученика в том же пространстве имён; доступны `test(name, fn)` (fn обычная или async), `assert_equal(actual, expected, msg="")` и обычный `assert`. Модуль ученика выполняется с `__name__ == "__main__"`, допустим `await` верхнего уровня. Доступна стандартная библиотека, кроме потоков, процессов, сети и `input()` без stdin.
5. **csharp**: `stdout` (со `stdin`) и `harness`. Для `stdout` ученик пишет программу (top-level statements или `Main`). Для `harness` код ученика не содержит точки входа, а файл проверки — вторая единица компиляции с top-level statements и вызовами `await Check.Test("имя", () => {...})` (есть async-вариант), `Check.Equal(expected, actual)`, `Check.True(cond, msg)`, `Check.Throws<T>(...)`. Включены ImplicitUsings и Nullable. Только BCL: без NuGet, ASP.NET Core, сети, файлов и потоков (`Task` и `async` работают в одном потоке).
6. **react**: только `harness`. Ученик пишет JSX-модуль; `import` разрешён из `react`, `react-dom`, остальное — по списку в `tools/checkers/README.md`; компонент объявляется на верхнем уровне и экспортируется по умолчанию. Тестовый файл — JSX с теми же именами в области видимости и помощниками `test`, `assert`, `assertEqual`, `render(<X/>)` → `{container, rerender, unmount}`, `screen.getByText/getByRole/getByLabelText/queryBy…`, `await click(el)`, `await type(el, "текст")`, `await waitFor(fn)`.
7. **git**: `{ "kind": "git", "setup": "setup.sh", "verify": "verify.json" }`. `setup`, `starter` и `solution` — сценарии из строк-команд симулятора (git и простые `echo > >>`, `cat`, `ls`, `mkdir`, `rm`, `mv`). Ученик вводит команды в терминале; `verify` — массив условий о состоянии репозитория, формат описан в `tools/checkers/README.md`. Симулятор — один модуль для браузера и валидатора.

Для python, csharp, react формат строк результата (`##PASS`/`##FAIL`) и правило успеха те же, что в harness выше. В API у `check` поле `setup` и `verify` для git содержат сам сценарий и сам массив.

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
| `DELETE /api/me` | `{password}` → 204: удаляет аккаунт, сессии, ссылки сброса и прогресс одной транзакцией, гасит cookie. Неверный пароль — 403 `wrong_password`, единственный админ — 409 `last_admin`; лимиты общие со входом |
| `GET /api/me/export` | файл (`Content-Disposition: attachment`, `no-store`): `{email,name,createdAt,progress:[...]}` без хешей |
| `POST /api/client-errors` | `{message,stack,path}` → 204; только в журнал. Тело до 16 КБ, `message` ≤ 500 символов, `stack` ≤ 2000, `path` ≤ 200 байт; другие поля — 400; параметры адресов и email вырезаются |
| `POST /api/auth/register` | `{email,name,password}` → `{user}` |
| `POST /api/auth/login` | `{email,password}` → `{user}` |
| `POST /api/auth/logout` | → 204 |
| `POST /api/auth/reset` | `{token,password}` → 204, завершает все сессии |
| `GET /api/courses` | `{courses:[{slug,title,description,language,level,lessonCount,stepCount}]}` |
| `GET /api/courses/{course}` | `{course:{...,modules:[{slug,title,lessons:[{slug,title,summary,minutes,steps:[{key,type,title}]}]}]}}` |
| `GET /api/courses/{course}/lessons/{lesson}` | `{course:{slug,title,language}, module:{slug,title}, lesson:{slug,title,summary,minutes,steps:[{key,type,title,data}]}, prev:{slug,title}\|null, next:{slug,title}\|null}` |
| `GET /api/progress` | `{items:[{course,lesson,step,completed,code,updatedAt}]}` |
| `PUT /api/progress/{course}/{lesson}/{step}` | `{completed?,code?}` → `{item}`; `completed` не сбрасывается из true в false; `code` ≤ 64 КБ |
| `POST /api/progress/merge` | `{items:[{course,lesson,step,completed,code,updatedAt}]}` → `{items}` (весь прогресс); completed = OR, код новее побеждает; до 6000 элементов и до 16 МБ тела на запрос (больше — 400/413), больший объём клиент делит на несколько запросов |
| `GET /api/assistant` | `{enabled,provider}`; без ключей `{enabled:false,provider:""}` |
| `POST /api/assistant` | `{course,lesson,step,mode:"hint"\|"error"\|"explain"\|"ask",question?,code?,result?,history?:[{role:"user"\|"assistant",text}]}` → `{answer}` |

Помощник: урок берётся из БД по `course/lesson/step` (только опубликованный). Пределы запроса: тело 64 КБ, `question` ≤ 1000 символов (обязателен при `ask`), `code` ≤ 16 КБ, `result` ≤ 4 КБ, `history` ≤ 8 реплик по 4000 символов. Лимиты вопросов: гость по IP — 120 за 10 минут и 300 в сутки, вошедший — 15 и 60, весь сайт — 600 в сутки (429 `rate_limited` для личных, 503 `assistant_busy` для общего и при отказе моделей; 404, если помощник выключен). Разговор нигде не хранится; ссылки и картинки из ответов интерфейс не открывает и не загружает.

### Кэш

`GET /api/courses`, `/courses/{course}` и уроки (только ответы 200 и подтверждающие их 304): `Cache-Control: public, max-age=0, s-maxage=60, stale-while-revalidate=60` и ETag. CDN Vercel отдаёт их сам, браузер каждый раз переспрашивает. Поэтому правки из админки (в том числе снятие с публикации) посетители видят с задержкой около минуты, не больше двух; админка читает свои маршруты и видит изменения сразу. Всё остальное — `no-store`.

### Лимиты частоты

Рассчитаны на класс из 60 учеников за одним адресом: регистрация по IP — 360 в час, вход по IP — 300 за 10 минут, вход по email — 10 за 15 минут, сообщения об ошибках — 120 за 10 минут по IP и 600 в час на сайт, выгрузка — 10 за 10 минут на пользователя.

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

## Личные данные

Страница `/privacy` перечисляет, что хранится и куда передаётся. Меняете хранение, журналы, cookie или помощника — поправьте и её. Браузер сообщает об ошибках самого сайта (каждую раз за загрузку, не больше пяти), ошибки из воркеров и песочницы с кодом ученика не отправляются.

## Окружение сервера

`PORT` (8080), `DATABASE_URL`, `APP_ENV` (`development|production`), `STATIC_DIR` (`../frontend/dist`), `CONTENT_DIR` (`../content`), `ADMIN_EMAIL`, `ADMIN_PASSWORD`. Необязательные ключи помощника: `GEMINI_API_KEY`, `GROQ_API_KEY` (сначала спрашивается Gemini; без ключей помощник выключен).

## Запуск Go в браузере

Настоящие `cmd/compile` и `cmd/link`, собранные под `js/wasm`, плюс архивы пакетов. Ассеты не коммитятся, собираются скриптом `frontend/scripts/build-go-toolchain.sh` в `frontend/public/go-toolchain/<hash>/`, отдаются с `immutable` и gzip. Около 18 МБ сжатыми, грузятся только по первому запуску Go.

Доступные пакеты: `fmt strings strconv errors sort math math/rand os bufio bytes time sync sync/atomic context unicode unicode/utf8 slices maps cmp encoding/json regexp io testing reflect container/heap container/list` и их зависимости. `net/http` в задачах недоступен, его можно объяснять в теории.

Python: Pyodide в Worker. C#: .NET WASM + Roslyn в Worker. React: Sucrase + React с DOM-эмуляцией в Worker для проверок и песочница `iframe sandbox="allow-scripts"` (`/react-sandbox.html`, собственный CSP) для живого просмотра. Git: симулятор на TypeScript. Каждая среда грузится только по первому запуску и раздаётся с нашего домена.

JavaScript: Web Worker, DOM нет. SQL: `sql.js` (SQLite в WASM).

## Дизайн

Тёмный, в духе редактора кода; есть светлая тема. Удобное чтение важнее украшений. Мобильная версия обязательна, WCAG AA.

## Нагрузка при разработке

Тяжёлые команды (сборка Go/.NET под WASM, `go test -race`, полная проверка курса) запускать с `nice -n 15` и по одной на агента. Проверять прежде всего изменённый урок, весь курс — один раз в конце.

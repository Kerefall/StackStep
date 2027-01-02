# StackStep: фронтенд

React, TypeScript и Vite. Код учеников выполняется только в браузере, на сервер он попадает лишь как сохранённый черновик.

## Запуск

Нужны Node.js 22+ и, для тулчейна Go, Go 1.25.

```bash
npm ci
npm run go-toolchain   # компилятор Go для браузера, один раз и после обновления Go
npm run python-runtime # среда Python
npm run csharp-runtime # среда C#
npm run dev            # http://localhost:5173, /api проксируется на localhost:8080
```

Без бэкенда: `npm run dev:mock`. Мок API лежит в `mock/`, читает `../content` при старте и в продакшен-сборку не попадает. Собранный сайт с моком: `npx vite build && npm run preview:mock` (порт 5174, те же заголовки CSP, что у бэкенда).

| Команда | Что делает |
| --- | --- |
| `npm run build` | проверка типов и сборка в `dist/` |
| `npm run typecheck` | только типы |
| `npm run lint` | ESLint |
| `npm test` | Vitest; тесты Go пропускаются, если тулчейн не собран |

## Устройство

- `src/pages`, `src/lesson`: страницы и шаги урока. `src/admin`: админка, грузится отдельно.
- `src/state/progress.ts`: прогресс. У гостя он в localStorage, при входе отправляется в `/api/progress/merge`, дальше сохраняется на сервере.
- `src/lib/learning.ts`: следующий шаг, счётчики модулей, уроки за сегодня. Всё вычисляется из прогресса.
- `src/runners`: запуск кода. Контракт в `types.ts`, список языков в `registry.ts`, сравнение результатов в `verdict.ts`. Правила проверки должны совпадать с `tools/validate-content.mjs`.
- `public/theme.js`: ставит тему до первой отрисовки. Отдельный файл, потому что CSP запрещает встроенные скрипты.

## Как выполняется код

- **Go**: настоящие `compile` и `link`, собранные под WebAssembly. Около 18 МБ в gzip скачиваются при первом запуске и остаются в Cache Storage. Доступные пакеты перечислены в `PACKAGES` в `scripts/build-go-toolchain.sh`.
- **JavaScript**: отдельный blob-воркер с консолью в стиле Node.js, без сети.
- **SQL**: sql.js (SQLite) в воркере, для каждой проверки новая база.

Программа останавливается через 10 секунд, вывод ограничен 512 КБ.

Сборки тулчейнов лежат в `public/` и копируются в `dist/`, поэтому собирайте их до `npm run build`.

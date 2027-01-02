Напишите:

- `request(url, options)` — вызывает `fetch`; при неуспешном ответе бросает `Error` с текстом `Ошибка <статус>`; иначе возвращает разобранный JSON;
- `getTodos()` — `GET /api/todos`;
- `addTodo(title)` — `POST /api/todos` с телом `{"title": …}` и заголовком `Content-Type: application/json`.

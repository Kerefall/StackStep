Обработчик упрощён до `type Handler func(path string) string`, а слой — `type Middleware func(Handler) Handler`. Напишите:

- `chain(h Handler, ms ...Middleware) Handler` — оборачивает обработчик так, что **первый** слой в списке оказывается самым внешним;
- `onlyPrefix(prefix string) Middleware` — слой, который пропускает пути с таким началом, а для остальных возвращает `403`, не вызывая обработчик.

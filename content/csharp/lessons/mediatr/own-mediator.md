Напишите класс `Mediator`:

- `Register<TRequest, TResult>(Func<TRequest, TResult> handler)` — обработчик для типа запроса. Повторная регистрация → `InvalidOperationException`;
- `Send<TResult>(object request)` — найти обработчик по типу запроса и вернуть результат. Обработчика нет → `InvalidOperationException`.

Внутри обработчики удобно хранить как `Func<object, object?>`, приводя типы при вызове.

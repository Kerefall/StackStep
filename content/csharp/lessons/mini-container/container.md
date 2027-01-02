Допишите `Container` и `Scope`:

- `Add<T>(Lifetime lifetime, Func<Scope, T> factory)` регистрирует сервис;
- `CreateScope()` создаёт область;
- `Scope.Get<T>()` возвращает сервис с учётом времени жизни. Незарегистрированный тип → `InvalidOperationException`.

Фабрика получает область, чтобы достать из неё другие сервисы.

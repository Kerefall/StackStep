Допишите класс `Validator<T>`:

- `Rule(string field, Func<T, bool> isValid, string message)` добавляет правило и возвращает сам объект, чтобы вызовы шли цепочкой;
- `Validate(T value)` возвращает `Dictionary<string, List<string>>`: поле → сообщения всех нарушенных правил в порядке добавления. Полей без ошибок в словаре нет.

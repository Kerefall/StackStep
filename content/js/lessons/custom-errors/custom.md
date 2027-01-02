Классы ошибок удобно расширять: так обработчик отличает «неверный ввод» от сбоя программы и получает подробности.

```js
class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

try {
  throw new ValidationError('email', 'Укажите адрес');
} catch (error) {
  if (!(error instanceof ValidationError)) throw error;
  console.log(`${error.field}: ${error.message}`);
}
```

Вывод:

```text
email: Укажите адрес
```

Сообщение передаём в `super`. Поле `name` задаём сами, иначе в нём останется `'Error'`. Проверка `instanceof` пропускает посторонние ошибки дальше: опечатку в коде нельзя показывать пользователю как «неверный ввод».

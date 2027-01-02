```js
const email = 'info@museum.org';
console.log(email.includes('@'));
console.log(email.startsWith('info'), email.endsWith('.ru'));
console.log(email.indexOf('@'));
console.log(email.indexOf('!'));
```

Вывод:

```text
true
true false
4
-1
```

`indexOf` возвращает индекс первого вхождения или `-1`, если подстроки нет. Поиск учитывает регистр, поэтому перед сравнением текст от пользователя часто приводят к нижнему регистру: `text.toLowerCase()`.

Выбирайте метод по вопросу. Нужно «да» или «нет» — берите `includes`. Важно место в начале или в конце — `startsWith` и `endsWith`, они точнее выражают намерение. Нужна позиция, чтобы потом вырезать часть строки, — `indexOf`.

Пустая строка содержится в любой строке, поэтому `email.includes('')` всегда истинно. Это стоит помнить, когда искомый текст вводит пользователь.

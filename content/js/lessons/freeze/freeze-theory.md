`Object.freeze(obj)` запрещает менять поля объекта. В **строгом режиме** попытка записи вызывает `TypeError`, в обычном — молча игнорируется. Строгий режим включён в модулях и классах, его можно включить и строкой `'use strict';` в начале файла или функции.

```js
const config = Object.freeze({ url: '/api', retry: { count: 3 } });
config.retry.count = 5;
console.log(config.retry.count, Object.isFrozen(config));
```

Вывод:

```text
5 true
```

Заморозка тоже поверхностная: вложенный объект `retry` остался изменяемым. И не путайте её с `const`: `const` защищает имя переменной, `freeze` — содержимое объекта.

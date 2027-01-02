Если вызвать ту же функцию без точки, объекта перед ней нет, и `this` теряется:

```js
const user = {
  name: 'Ада',
  hello() {
    'use strict';
    return this === undefined ? 'объект потерян' : this.name;
  },
};
console.log(user.hello());

const hello = user.hello;
console.log(hello());
```

Вывод:

```text
Ада
объект потерян
```

`const hello = user.hello` копирует только функцию, без связи с `user`. В строгом режиме `this` при таком вызове — `undefined`, и чтение `this.name` закончилось бы `TypeError`. В обычном режиме `this` станет глобальным объектом, и ошибка превратится в тихий `undefined`.

То же случается, когда метод передают колбэком: `setTimeout(user.hello, 1000)` вызовет его уже без объекта.

Вне функций `this` зависит от окружения: в обычном скрипте страницы это `window`, в модуле — `undefined`. Полагаться на такой `this` не стоит, для глобального объекта есть `globalThis`.

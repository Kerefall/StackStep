`this` можно указать явно. У каждой функции есть методы `call` и `apply`: первый аргумент станет `this`, остальные — аргументами функции.

```js
function introduce(greeting, mark) {
  return `${greeting}, я ${this.name}${mark}`;
}
const robot = { name: 'R2' };
console.log(introduce.call(robot, 'Привет', '!'));
console.log(introduce.apply(robot, ['Здравствуйте', '.']));
```

Вывод:

```text
Привет, я R2!
Здравствуйте, я R2.
```

Разница одна: `call` получает аргументы через запятую, `apply` — массивом. Сейчас вместо `apply` обычно пишут `fn.call(obj, ...args)`.

С их помощью можно **одолжить метод** у другого объекта. Классический пример — массивоподобные объекты, у которых нет методов массива:

```js
const like = { 0: 'а', 1: 'б', length: 2 };
console.log(Array.prototype.join.call(like, '-'));
```

Вывод:

```text
а-б
```

Метод `join` обращается только к `length` и индексам через `this`, поэтому ему подходит и такой объект. `Array.prototype` — место, где хранятся методы всех массивов.

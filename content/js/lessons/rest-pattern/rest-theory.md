Запись `...` имеет два противоположных смысла. Какой из них действует, зависит от места.

## Rest: собрать остальное

В образце слева от `=` или в параметрах функции `...` собирает всё, что осталось:

```js
const [first, ...others] = ['a', 'b', 'c'];
console.log(first, others.length);

const { password, ...safeUser } = { name: 'Ким', age: 30, password: '***' };
console.log(JSON.stringify(safeUser));

function joinAll(separator, ...parts) {
  return parts.join(separator);
}
console.log(joinAll('/', 'home', 'docs', 'cv'));
```

Вывод:

```text
a 2
{"name":"Ким","age":30}
home/docs/cv
```

`others` и `parts` — обычные массивы. Rest-элемент всегда последний. Приём с `...safeUser` — простой способ получить объект без одного поля и не трогать исходный.

Spread и rest вместе позволяют обернуть любую функцию, не зная числа её параметров:

```js
const withLog = (fn) => (...args) => {
  console.log(`Аргументов: ${args.length}`);
  return fn(...args);
};
const loggedMax = withLog(Math.max);
console.log(loggedMax(3, 9, 4));
```

Вывод:

```text
Аргументов: 3
9
```

Слева от стрелки `...args` собирает аргументы в массив, а в вызове `fn(...args)` раскладывает его обратно.

Копия через spread — **поверхностная**: вложенные объекты остаются общими. Что из этого следует, разберём в следующем уроке.

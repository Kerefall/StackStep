```js
const tasks = ['письмо', 'отчёт'];
tasks.push('звонок');
tasks.unshift('почта');
console.log(JSON.stringify(tasks));

const last = tasks.pop();
const first = tasks.shift();
console.log(last, first);
console.log(JSON.stringify(tasks));
```

Вывод:

```text
["почта","письмо","отчёт","звонок"]
звонок почта
["письмо","отчёт"]
```

- `push` добавляет в конец и возвращает новую длину.
- `pop` удаляет последний элемент и возвращает его.
- `unshift` и `shift` делают то же с началом массива.

Операции в начале на больших массивах медленнее: сдвигаются все остальные элементы.

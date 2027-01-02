`for...of` перебирает массивы, строки, `Map` и `Set`, потому что все они соблюдают одно соглашение:

- у **перебираемого** объекта есть метод с ключом `Symbol.iterator`, он возвращает итератор;
- у **итератора** есть метод `next()`, он возвращает объект `{ value, done }`.

```js
const range = {
  from: 1,
  to: 3,
  [Symbol.iterator]() {
    let current = this.from;
    const last = this.to;
    return {
      next: () =>
        current <= last ? { value: current++, done: false } : { value: undefined, done: true },
    };
  },
};
for (const n of range) console.log(n);
console.log(Math.max(...range));
```

Вывод:

```text
1
2
3
3
```

Цикл вызывает `next`, пока `done` не станет `true`. Тем же протоколом пользуются spread, деструктуризация, `Array.from`, `new Set(...)`.

Состояние (`current`) лежит внутри метода, поэтому каждый перебор начинается заново.

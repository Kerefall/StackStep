Напишите `memoize(fn)` для функции от одного объекта. Для того же объекта `fn` вызывается один раз, дальше возвращается запомненный результат, даже если он `undefined`. Объекты не должны удерживаться в памяти.

```js
let calls = 0;
const count = memoize((list) => { calls++; return list.length; });
const list = [1, 2];
count(list) + count(list) // → 4
calls // → 1
```

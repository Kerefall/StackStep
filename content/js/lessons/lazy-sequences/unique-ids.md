Напишите генератор `freeIds(taken)`. Он бесконечно выдаёт целые числа от 1, пропуская те, что есть в массиве `taken`.

```js
const ids = freeIds([1, 3]);
ids.next().value // → 2
ids.next().value // → 4
```

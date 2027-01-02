Напишите `processInChunks(items, size, handle, done)`. Обработайте `size` элементов подряд функцией `handle`, затем уступите поток через `setTimeout(..., 0)` и продолжите со следующими. После всех элементов один раз вызовите `done()`. Первую порцию обработайте сразу.

```js
const seen = [];
processInChunks([1, 2, 3], 2, (x) => seen.push(x), () => {});
seen // → [1, 2]
```

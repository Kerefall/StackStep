Напишите функцию `brighten(pixels, delta)`. `pixels` — `Uint8Array`. Верните **новый** `Uint8Array`, где каждое значение увеличено на `delta`, но остаётся в пределах от 0 до 255. `delta` бывает отрицательной.

```js
Array.from(brighten(new Uint8Array([10, 250]), 20)) // → [30, 255]
```

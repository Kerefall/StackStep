Напишите функцию `createNumbering(start, step)`. Она возвращает функцию без параметров. Первый вызов возвращённой функции даёт `start`, каждый следующий — на `step` больше. Если `step` не передан, он равен 1.

```js
const nextInvoice = createNumbering(100, 10);
nextInvoice() // → 100
nextInvoice() // → 110

const nextRow = createNumbering(1);
nextRow() // → 1
nextRow() // → 2
nextInvoice() // → 120
```

Напишите `parseStatement(text, parseLine)`. Пустые строки пропускайте. Верните объект: `expenses` — успешно разобранные записи, `errors` — массив `{ line, message }`, где `line` — номер строки в тексте с единицы. Одна плохая строка не должна мешать остальным.

```js
const parse = (s) => { if (s === 'bad') throw new Error('Ой'); return s; };
parseStatement('a\n\nbad', parse) // → { expenses: ['a'], errors: [{ line: 3, message: 'Ой' }] }
```

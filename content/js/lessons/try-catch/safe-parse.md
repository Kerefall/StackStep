Напишите функцию `parseOr(text, fallback)`: она возвращает разобранный JSON, а если текст испорчен — `fallback`.

```js
parseOr('[1,2]', []) // → [1, 2]
parseOr('[1,', []) // → []
parseOr('null', 5) // → null
```

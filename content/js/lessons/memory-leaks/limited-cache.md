Напишите класс `LimitedCache`. Конструктор принимает `limit` (не меньше 1). Методы: `set(key, value)`, `get(key)`, `has(key)` и геттер `size`. Если после добавления записей больше `limit`, удаляется самая старая по времени добавления. Обновление имеющегося ключа ничего не вытесняет и места в очереди не меняет.

```js
const cache = new LimitedCache(2);
cache.set('a', 1);
cache.set('b', 2);
cache.set('c', 3);
cache.has('a') // → false
cache.size // → 2
```

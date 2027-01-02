Напишите `async`-функцию `getJson(url, fetchFn)`. `fetchFn` работает как `fetch`. Если `ok` ложно, выбросьте `Error` с сообщением `HTTP 404` (с нужным кодом). Иначе верните разобранное тело.

Передавать `fetch` параметром удобно для проверки: настоящая сеть не нужна.

```js
const fakeFetch = async () => ({ ok: true, status: 200, json: async () => ({ id: 5 }) });
getJson('/api/users/5', fakeFetch) // → { id: 5 }
```

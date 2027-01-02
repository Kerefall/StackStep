Напишите `loadAvailable(ids, load)`. Запустите `load(id)` для всех `ids` **одновременно**. Верните объект: `loaded` — массив успешных результатов, `failed` — массив id, которые не загрузились. Порядок — как в `ids`.

```js
const load = async (id) => { if (id === 2) throw new Error('нет'); return `#${id}`; };
loadAvailable([1, 2, 3], load) // → { loaded: ['#1', '#3'], failed: [2] }
```

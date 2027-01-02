Даны функции `getUser(id)` и `getWeather(city)`, обе возвращают промисы. Напишите `async`-функцию `weatherFor(id, api)`, которая возвращает строку `'Город: погода'`. Если любой запрос отклонён, верните `'Нет данных'`.

```js
const api = {
  getUser: async (id) => ({ id, city: 'Омск' }),
  getWeather: async (city) => 'снег',
};
weatherFor(1, api) // → 'Омск: снег'
```

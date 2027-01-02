Напишите `loadCity(id, loadUser, done)`. Функция `loadUser(id, cb)` вызывает `cb(error, user)`. При ошибке передайте её дальше: `done(error)`. При успехе вызовите `done(null, user.city)`, а если города нет — `done(null, 'неизвестно')`.

```js
const loadUser = (id, cb) => cb(null, { city: 'Омск' });
let answer;
loadCity(1, loadUser, (error, city) => { answer = city; });
answer // → 'Омск'
```

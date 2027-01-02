Напишите класс `ValidationError` (наследник `Error`, поля `name` и `field`) и функцию `validateUser(user)`. Проверки по порядку:

1. `login` короче 3 символов — поле `login`, сообщение `Слишком короткий логин`;
2. в `email` нет `@` — поле `email`, сообщение `Неверный адрес`.

Если всё в порядке, верните `true`. `login` и `email` — всегда строки.

```js
validateUser({ login: 'masha', email: 'm@site.org' }) // → true
```

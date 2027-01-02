Напишите функцию `minLength(limit)`. Она возвращает функцию, которая проверяет строку: `true`, если после удаления пробелов по краям в ней не меньше `limit` символов.

```js
const isLogin = minLength(3);
isLogin('Ева') // → true
isLogin(' я ') // → false
minLength(8)('пароль') // → false
```

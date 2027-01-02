Напишите функцию `getTheme(user)`. Верните `user.settings.theme`, а если на любом шаге значения нет — `'light'`. Сам `user` тоже может быть `null`.

```js
getTheme({ settings: { theme: 'dark' } }) // → 'dark'
getTheme({}) // → 'light'
getTheme(null) // → 'light'
```

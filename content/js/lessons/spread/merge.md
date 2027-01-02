Напишите функцию `playerSettings(options)`. Она накладывает `options` на настройки по умолчанию `{ volume: 50, speed: 1, loop: false }` и возвращает новый объект. Аргумент может отсутствовать.

```js
playerSettings({ volume: 0 }) // → { volume: 0, speed: 1, loop: false }
playerSettings() // → { volume: 50, speed: 1, loop: false }
```

Напишите упрощённый `createRequire(files)`. `files` — объект, где ключ — имя модуля, а значение — функция `(module, require)`, она заполняет `module.exports`. Верните функцию `require(name)`:

- при первом обращении создайте `module = { exports: {} }`, выполните функцию модуля и запомните `module`;
- при повторном верните запомненный `module.exports`, не выполняя код снова;
- если модуля нет, выбросьте `Error` с сообщением `Модуль не найден: имя`.

```js
const req = createRequire({
  tax: (module) => { module.exports = { rate: 20 }; },
  app: (module, require) => { module.exports = require('tax').rate + 1; },
});
req('app') // → 21
```

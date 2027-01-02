Напишите функцию `bindMethods(obj, names)`. Она возвращает новый объект, в котором лежат методы `obj` с указанными именами, привязанные к `obj`. Исходный объект не меняйте.

```js
const light = { on: false, toggle() { this.on = !this.on; return this.on; } };
const { toggle } = bindMethods(light, ['toggle']);
toggle() // → true
light.on // → true
```

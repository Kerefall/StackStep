Напишите функцию `newForm(template, name)`. Она возвращает полностью независимую копию шаблона, где в `owner.name` записано имя. Шаблон не должен меняться.

```js
const template = { owner: { name: '' }, answers: [] };
newForm(template, 'Ия') // → { owner: { name: 'Ия' }, answers: [] }
template.owner.name // → ''
```

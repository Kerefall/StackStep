Функция `addAll(list, names)` должна добавить все имена через метод `list.add`. Сейчас метод передан напрямую и теряет `this`. Исправьте вызов.

```js
const list = { items: [], add(name) { this.items.push(name); } };
addAll(list, ['Ян', 'Ия']);
list.items // → ['Ян', 'Ия']
```

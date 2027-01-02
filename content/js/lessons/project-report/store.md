Напишите класс `ExpenseStore`.

- `add(expense)` добавляет запись и вызывает всех подписчиков, передавая им текущий список;
- геттер `items` возвращает **копию** списка: изменение копии не влияет на хранилище;
- `subscribe(fn)` подписывает функцию и возвращает функцию отписки.

```js
const store = new ExpenseStore();
const sizes = [];
const unsubscribe = store.subscribe((items) => sizes.push(items.length));
store.add({ kop: 100 });
unsubscribe();
store.add({ kop: 200 });
sizes // → [1]
store.items.length // → 2
```

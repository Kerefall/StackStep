`loadOrder(id)` возвращает промис с объектом `{ items }`, где у каждого товара `price` и `qty`. Напишите `orderTotal(id, loadOrder)`, которая возвращает промис со строкой `'Итого: N'`.

```js
const loadOrder = () => Promise.resolve({ items: [{ price: 50, qty: 2 }] });
orderTotal(1, loadOrder) // → 'Итого: 100'
```

В примере показано значение, которым промис исполнится.

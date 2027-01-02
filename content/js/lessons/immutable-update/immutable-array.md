Рецепты для трёх основных операций:

```js
const cart = [{ id: 1, qty: 1 }, { id: 2, qty: 3 }];

const added = [...cart, { id: 3, qty: 1 }];
const removed = cart.filter((item) => item.id !== 1);
const updated = cart.map((item) =>
  item.id === 2 ? { ...item, qty: item.qty + 1 } : item
);

console.log(added.length, removed.length, updated[1].qty, cart[1].qty);
console.log(updated[0] === cart[0]);
```

Вывод:

```text
3 1 4 3
true
```

В колбэке `map` объект нельзя менять напрямую: запись `item.qty++` испортила бы исходную корзину, хотя массив и новый.

Если известен индекс, есть методы, которые возвращают копию: `with(index, value)` заменяет один элемент, `toSpliced` работает как `splice`. Например, `[1, 2, 3].with(1, 20)` вернёт `[1, 20, 3]`.

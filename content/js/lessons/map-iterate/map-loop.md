```js
const prices = new Map([['чай', 120], ['кофе', 300]]);
for (const [name, price] of prices) {
  console.log(`${name}: ${price}`);
}

const sorted = [...prices].toSorted((a, b) => b[1] - a[1]);
console.log(sorted[0][0]);

const plain = Object.fromEntries(prices);
const back = new Map(Object.entries(plain));
console.log(JSON.stringify(plain), back.size);
```

Вывод:

```text
чай: 120
кофе: 300
кофе
{"чай":120,"кофе":300} 2
```

`new Map` принимает массив пар. Spread превращает словарь обратно в массив пар, и тогда доступны все методы массивов. Отдельно ключи и значения дают `prices.keys()` и `prices.values()`. Это не массивы, а итераторы: их можно перебрать или разложить через `[...]`.

Группировка в `Map` тоже есть: `Map.groupBy(items, fn)` работает как `Object.groupBy`, но сохраняет тип ключей.

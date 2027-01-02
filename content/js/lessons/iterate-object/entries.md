```js
const votes = { да: 12, нет: 5 };
console.log(Object.keys(votes).join(' '));
console.log(Object.values(votes).join(' '));

for (const entry of Object.entries(votes)) {
  console.log(`${entry[0]}: ${entry[1]}`);
}
```

Вывод:

```text
да нет
12 5
да: 12
нет: 5
```

`Object.entries` превращает объект в массив пар `[ключ, значение]`, `Object.fromEntries` собирает обратно. Между ними можно применить `map` и `filter`.

Порядок ключей — порядок добавления, с одним исключением: ключи, похожие на неотрицательные целые числа, идут первыми по возрастанию.

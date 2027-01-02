Большинство циклов по массиву делают одно из нескольких типичных действий: преобразуют каждый элемент, отбирают подходящие, ищут, сводят к одному значению. Для каждого действия есть метод. Он принимает колбэк и сам вызывает его для элементов.

```js
const prices = [1200, 350, 80, 2400];

const withDelivery = prices.map((price) => price + 100);
const cheap = prices.filter((price) => price < 1000);

console.log(withDelivery.join(' '));
console.log(cheap.join(' '));
console.log(prices.join(' '));
```

Вывод:

```text
1300 450 180 2500
350 80
1200 350 80 2400
```

- `map` возвращает новый массив той же длины: в нём результаты колбэка.
- `filter` возвращает новый массив из элементов, для которых колбэк вернул истинное значение.

Исходный массив не меняется, поэтому методы легко соединять в цепочку:

```js
const names = ['  олег', 'ИННА ', '', 'юрий'];
const clean = names
  .map((name) => name.trim().toLowerCase())
  .filter((name) => name !== '')
  .map((name) => name[0].toUpperCase() + name.slice(1));
console.log(clean.join(', '));
```

Вывод:

```text
Олег, Инна, Юрий
```

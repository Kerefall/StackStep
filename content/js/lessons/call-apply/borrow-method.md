У `printer` есть метод `label`, а у товаров его нет. Напишите функцию `labels(items, printer)`, которая вернёт массив результатов `label` для каждого товара с валютой `'₽'`. Добавлять поля товарам нельзя.

```js
const printer = { label(currency) { return `${this.name}: ${this.price} ${currency}`; } };
labels([{ name: 'Чай', price: 90 }], printer) // → ['Чай: 90 ₽']
```

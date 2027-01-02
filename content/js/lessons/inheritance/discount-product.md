Дан класс `Product`. Напишите класс `SaleProduct`, который от него наследуется. Конструктор принимает `(name, price, percent)`. Метод `getPrice` возвращает цену со скидкой, метод `label` переписывать не нужно.

```js
new SaleProduct('Чай', 200, 10).getPrice() // → 180
new SaleProduct('Чай', 200, 10).label() // → 'Чай: 180'
```

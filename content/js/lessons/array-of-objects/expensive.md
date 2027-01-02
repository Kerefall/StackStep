Напишите функцию `expensiveNames(products, limit)`. Она возвращает названия товаров дороже `limit`, от самых дорогих к дешёвым. У товара поля `name` и `price`. Исходный массив не меняйте.

```js
const products = [{ name: 'Стул', price: 3000 }, { name: 'Стол', price: 9000 }, { name: 'Лампа', price: 900 }];
expensiveNames(products, 1000) // → ['Стол', 'Стул']
```

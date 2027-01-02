```js
const colors = ['красный', 'синий', 'белый', 'синий'];
console.log(colors.includes('белый'));
console.log(colors.indexOf('синий'), colors.lastIndexOf('синий'));
console.log(colors.indexOf('чёрный'));
```

Вывод:

```text
true
1 3
-1
```

Не пишите `if (colors.indexOf(x))`: для первого элемента индекс 0 ложен, а для отсутствующего −1 истинен. Чтобы проверить наличие, используйте `includes`.

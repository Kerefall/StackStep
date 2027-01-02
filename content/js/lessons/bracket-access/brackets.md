Когда имя поля хранится в переменной или содержит пробел, нужны скобки:

```js
const stock = { apple: 5, 'green tea': 2 };
const product = 'apple';
console.log(stock[product]);
console.log(stock['green tea']);
console.log(stock.product);
```

Вывод:

```text
5
2
undefined
```

Последняя строка ищет поле с буквальным именем `product`, а его нет. Это частая ошибка.

Ключи объекта — строки (или символы). Число в роли ключа превратится в строку: `obj[1]` и `obj['1']` — одно и то же.

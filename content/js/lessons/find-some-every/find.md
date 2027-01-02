```js
const temps = [14, 19, 23, 17];
console.log(temps.find((t) => t > 18));
console.log(temps.findIndex((t) => t > 30));
console.log(temps.some((t) => t > 20));
console.log(temps.every((t) => t > 15));
```

Вывод:

```text
19
-1
true
false
```

`find` возвращает первый подходящий элемент или `undefined`, `findIndex` — его индекс или `-1`. `some` проверяет, есть ли хотя бы один подходящий, `every` — подходят ли все. Все четыре останавливаются, как только ответ известен. Для пустого массива `every` вернёт `true`, а `some` — `false`.

Условия объединяют операторами `&&` (и), `||` (или), `!` (не).

```js
const age = 20;
const hasTicket = true;
const isBlocked = false;
console.log(age >= 18 && hasTicket);
console.log(age < 7 || age > 65);
console.log(!isBlocked);
```

Вывод:

```text
true
false
true
```

`&&` сильнее, чем `||`, но при смешивании лучше поставить скобки. Ещё одна ловушка — диапазон: запись `10 < x < 20` не работает как в математике, нужно `x > 10 && x < 20`.

Сложное условие легче читать, если дать ему имя: `const canEnter = age >= 18 && hasTicket;`, а затем `if (canEnter)`. Заодно его можно напечатать и проверить отдельно.

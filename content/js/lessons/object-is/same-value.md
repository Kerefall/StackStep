У `===` есть две странности: `NaN` не равен самому себе, а `0` равен `-0`. Функция `Object.is` работает по алгоритму **SameValue** и отвечает наоборот:

```js
console.log(NaN === NaN, Object.is(NaN, NaN));
console.log(0 === -0, Object.is(0, -0));
console.log([1, NaN].includes(NaN), [1, NaN].indexOf(NaN));
console.log(new Set([NaN, NaN, 0, -0]).size);
```

Вывод:

```text
false true
true false
true -1
2
```

Минус ноль получается, например, из `-1 * 0`. Обычно он незаметен.

Третья и четвёртая строки показывают ещё один алгоритм, **SameValueZero**: `NaN` равен себе, а нули не различаются. По нему работают `includes`, `Map` и `Set`. А `indexOf` использует `===` и `NaN` не находит.

| Сравнение | `NaN` с `NaN` | `0` с `-0` |
|---|---|---|
| `===` | нет | да |
| `Object.is` | да | нет |
| SameValueZero | да | да |

Часть возможностей доступна без подключения. Их удобно разделить на группы.

**Функции:** `parseInt`, `parseFloat`, `isNaN`, `structuredClone`, `encodeURIComponent` — готовит текст для адреса страницы.

**Наборы функций:** `Math`, `JSON`, `Intl` — правила разных языков для чисел, дат и сортировки.

**Классы:** `Date`, `Map`, `Set`, `RegExp`, `Error`, `Promise` и другие.

```js
console.log(encodeURIComponent('чай & мёд').includes('&'));
console.log(decodeURIComponent('%D1%8F'));
console.log(isNaN('текст'), Number.isNaN('текст'));
console.log(Number('42') === 42, typeof new Number(42));
```

Вывод:

```text
false
я
true false
true object
```

Третья строка — ловушка: глобальная `isNaN` сначала приводит аргумент к числу. Предпочитайте `Number.isNaN`.

Четвёртая показывает, что `Number(x)` преобразует значение, а `new Number(x)` создаёт объект-обёртку. Обёртки вручную не создают. Движок сам временно оборачивает строку, когда вы пишете `'abc'.length`.

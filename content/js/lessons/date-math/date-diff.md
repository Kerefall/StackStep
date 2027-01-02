Разность дат — миллисекунды. Сдвинуть дату помогает `setUTCDate`: лишние дни переходят в следующий месяц.

```js
const from = new Date('2026-02-27');
const to = new Date('2026-03-02');
const DAY = 24 * 60 * 60 * 1000;
console.log((to - from) / DAY);

const due = new Date(from);
due.setUTCDate(due.getUTCDate() + 30);
console.log(due.toISOString().slice(0, 10));
console.log(from.toISOString().slice(0, 10));
```

Вывод:

```text
3
2026-03-29
2026-02-27
```

`set`-методы изменяют сам объект, поэтому сначала сделана копия `new Date(from)`. В местном времени сутки иногда длятся 23 или 25 часов из-за перевода часов. Расчёт «в днях» через миллисекунды надёжен именно в UTC.

Сравнивать даты можно через `<` и `>`. Но `===` сравнит ссылки, поэтому для равенства используйте `a.getTime() === b.getTime()`.

Для показа есть `Intl.DateTimeFormat` и `toLocaleDateString('ru-RU')`. Новый набор объектов `Temporal` решает многие проблемы `Date`, но пока доступен не во всех браузерах.

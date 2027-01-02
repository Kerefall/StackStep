У массива значения сопоставляются по позиции. Ненужные элементы пропускают запятой:

```js
const [hours, minutes] = '14:35'.split(':');
console.log(hours, minutes);

const [winner, , third] = ['Нина', 'Егор', 'Ада'];
console.log(winner, third);

let a = 1;
let b = 2;
[a, b] = [b, a];
console.log(a, b);
```

Вывод:

```text
14 35
Нина Ада
2 1
```

Последний приём меняет переменные местами без третьей. Здесь важна `;` на предыдущей строке: без неё движок попытается прочитать `2[a, b]` как одно выражение.

Особенно удобен перебор пар:

```js
const stock = { гвозди: 120, шурупы: 80 };
for (const [name, count] of Object.entries(stock)) {
  console.log(`${name}: ${count}`);
}
```

Вывод:

```text
гвозди: 120
шурупы: 80
```

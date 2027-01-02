Встроенная функция `structuredClone` копирует данные на всю глубину:

```js
const team = { title: 'Альфа', members: ['Ян'], since: new Date(0) };
const clone = structuredClone(team);
clone.members.push('Ева');
console.log(team.members.length, clone.members.length);
console.log(clone.since instanceof Date);
```

Вывод:

```text
1 2
true
```

Она сохраняет даты, `Map`, `Set` и циклические ссылки. (Дату и проверку `instanceof` разберём позже, здесь важно, что тип не потерялся.) Функции она копировать не умеет и завершится ошибкой, а экземпляры ваших классов превратит в обычные объекты.

Раньше для этого писали `JSON.parse(JSON.stringify(obj))`. Такой способ превращает даты в строки и теряет поля со значением `undefined`.

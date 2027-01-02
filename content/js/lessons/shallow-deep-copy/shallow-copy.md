Записи `{ ...obj }`, `[...arr]`, `arr.slice()` создают новый внешний объект, но вложенные значения переносят как есть. Если внутри лежит объект, скопируется ссылка на него:

```js
const team = { title: 'Альфа', members: ['Ян'] };
const copy = { ...team };

copy.title = 'Бета';
copy.members.push('Ева');

console.log(team.title);
console.log(team.members.join(', '));
```

Вывод:

```text
Альфа
Ян, Ева
```

Название разделилось, а список участников остался общим.

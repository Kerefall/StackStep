Данные программ чаще всего — массивы объектов. Для них работают все методы прошлого урока, а `Object.groupBy` раскладывает элементы по группам:

```js
const staff = [
  { name: 'Ия', team: 'веб' },
  { name: 'Том', team: 'склад' },
  { name: 'Роза', team: 'веб' },
];
const byTeam = Object.groupBy(staff, (person) => person.team);
console.log(byTeam['веб'].map((person) => person.name).join(', '));
console.log(Object.keys(byTeam).length);
```

Вывод:

```text
Ия, Роза
2
```

Группы внутри результата — обычные массивы, поэтому их можно дальше сортировать, считать и преобразовывать. Исходный список не изменился: в группах лежат те же объекты, что и в нём.

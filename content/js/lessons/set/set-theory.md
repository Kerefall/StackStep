`Set` хранит значения без повторов. Добавление уже имеющегося значения ничего не меняет.

```js
const tags = new Set(['js', 'css']);
tags.add('js');
tags.add('html');
console.log(tags.size, tags.has('css'));
console.log([...tags].join(' '));

const unique = [...new Set([3, 1, 3, 2, 1])];
console.log(unique.join(' '));
```

Вывод:

```text
3 true
js css html
3 1 2
```

Последний приём — стандартный способ убрать повторы из массива. Порядок первых появлений сохраняется.

Равенство почти такое же, как у `===`, с одним отличием: `NaN` считается равным самому себе. Объекты сравниваются по ссылке, поэтому два отдельных объекта `{ id: 1 }` не считаются повтором. Чтобы убрать повторы по полю, храните в `Set` сами значения поля:

```js
const people = [{ id: 1, n: 'А' }, { id: 2, n: 'Б' }, { id: 1, n: 'В' }];
const seen = new Set();
const result = people.filter(({ id }) => {
  if (seen.has(id)) return false;
  seen.add(id);
  return true;
});
console.log(result.map(({ n }) => n).join(' '));
```

Вывод:

```text
А Б
```

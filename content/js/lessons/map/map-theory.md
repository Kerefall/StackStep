Объект удобен для записей с известными полями. Когда ключи заранее неизвестны, приходят из данных и часто добавляются или удаляются, лучше подходит `Map`.

```js
const visits = new Map();
visits.set('/home', 3);
visits.set('/about', 1);
visits.set('/home', visits.get('/home') + 1);

console.log(visits.get('/home'));
console.log(visits.get('/shop'));
console.log(visits.has('/about'), visits.size);

visits.delete('/about');
console.log(visits.size);
```

Вывод:

```text
4
undefined
true 2
1
```

`new Map()` создаёт пустой словарь. Обращайтесь к нему только через методы `set`, `get`, `has`, `delete`, `clear`. Запись `visits['/home'] = 1` допустима синтаксически, но создаст обычное поле объекта, о котором словарь ничего не знает.

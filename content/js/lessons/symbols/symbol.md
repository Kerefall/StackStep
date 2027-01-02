Каждый вызов `Symbol()` создаёт новое уникальное значение. Описание в скобках нужно лишь для отладки:

```js
const id = Symbol('id');
console.log(id === Symbol('id'), typeof id);

const user = { name: 'Ян', [id]: 42 };
console.log(user[id], Object.keys(user).join(), JSON.stringify(user));
console.log(Symbol.for('app') === Symbol.for('app'));
```

Вывод:

```text
false symbol
42 name {"name":"Ян"}
true
```

Символ может быть ключом объекта. Такое поле не столкнётся ни с каким строковым ключом, его не видят `Object.keys` и JSON. Это удобно, чтобы пометить чужой объект и ничего не сломать. Но это не защита: `Object.getOwnPropertySymbols` найдёт такие ключи.

`Symbol.for('app')` берёт символ из общего реестра по имени, поэтому результаты равны.

Сам язык использует **встроенные символы**. Например, по ключу `Symbol.iterator` хранится метод, благодаря которому работает `for...of`. О нём — следующий урок.

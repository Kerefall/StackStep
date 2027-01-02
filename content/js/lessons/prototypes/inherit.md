Напишите функцию `createFrom(proto, fields)`. Она создаёт объект с прототипом `proto` и записывает в него собственные поля из `fields`.

```js
const base = { role: 'гость', can() { return `${this.name}: ${this.role}`; } };
const user = createFrom(base, { name: 'Ия' });
user.can() // → 'Ия: гость'
Object.keys(user) // → ['name']
```

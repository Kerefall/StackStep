Напишите функцию `moveTo(person, city)`. Она возвращает новый объект, где заменено поле `address.city`. Исходный объект и его `address` не меняйте.

```js
const person = { name: 'Юна', address: { city: 'Псков', street: 'Лесная' } };
moveTo(person, 'Сочи') // → { name: 'Юна', address: { city: 'Сочи', street: 'Лесная' } }
person.address.city // → 'Псков'
```

Если `user.address` не задан, то `user.address.city` закончится ошибкой `TypeError`: нельзя читать поле у `undefined`. Оператор `?.` останавливается и возвращает `undefined`, если слева `null` или `undefined`:

```js
const user = { name: 'Вера' };
console.log(user.address?.city);
console.log(user.address?.city ?? 'город не указан');
console.log(user.phones?.[0]);
```

Вывод:

```text
undefined
город не указан
undefined
```

Сочетание `?.` и `??` читается как «взять, если есть, иначе запасное значение». Не ставьте `?.` везде подряд: если поле обязано быть, пусть ошибка покажет проблему сразу.

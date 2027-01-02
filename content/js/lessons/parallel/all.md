Два `await` подряд выполняются по очереди. Если операции не зависят друг от друга, запустите обе сразу и дождитесь вместе:

```js
const wait = (ms, value) => new Promise((r) => setTimeout(() => r(value), ms));

const [user, news] = await Promise.all([wait(20, 'Ия'), wait(10, '3 новости')]);
console.log(user, news);

const results = await Promise.allSettled([wait(5, 'ок'), Promise.reject(new Error('сбой'))]);
console.log(results.map((r) => r.status).join(' '));
```

Вывод:

```text
Ия 3 новости
fulfilled rejected
```

- `Promise.all` ждёт всех. Порядок результатов — как в массиве, а не по скорости. Первый же отказ отклоняет всё.
- `Promise.allSettled` дожидается каждого и не отклоняется. У результата есть `status` и поле `value` или `reason`.
- `Promise.race` повторяет исход первого завершившегося.
- `Promise.any` берёт первый **успешный**, а если отказали все, отклоняется.

Ни один из них не отменяет остальные операции.

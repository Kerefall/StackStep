Функция может получить данные, с которыми работать нельзя. Вернуть в ответ `null` — значит заставить каждого проверять результат. Вместо этого можно **выбросить** ошибку:

```js
function setAge(age) {
  if (typeof age !== 'number') throw new TypeError('Возраст должен быть числом');
  if (age < 0 || age > 150) throw new RangeError('Недопустимый возраст');
  return age;
}

try {
  setAge(200);
} catch (error) {
  console.log(error.name, '-', error.message);
  console.log(error instanceof RangeError, error instanceof Error);
}
```

Вывод:

```text
RangeError - Недопустимый возраст
true true
```

`throw` прерывает функцию, и ошибка поднимается по стеку вызовов до ближайшего `catch`. Если его нет, программа останавливается.

Встроенные виды ошибок: `TypeError` — неподходящий тип, `RangeError` — значение вне границ, `SyntaxError` — неверный текст, `ReferenceError` — неизвестное имя. Для остального подойдёт общий `Error`. Оператор `instanceof` проверяет вид.

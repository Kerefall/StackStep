Слово `await` приостанавливает функцию, пока промис не завершится, и возвращает его значение. Поток при этом свободен: работает остальной код.

```js
const load = (id) => Promise.resolve({ id, name: `Имя ${id}` });

async function showUser(id) {
  const user = await load(id);
  console.log(user.name);
  return user.name.length;
}

const promise = showUser(5);
console.log('функция ждёт');
console.log(await promise);
```

Вывод:

```text
функция ждёт
Имя 5
5
```

`await` можно писать внутри `async`-функции и на верхнем уровне модуля. В тренажёре курса верхний уровень тоже это разрешает.

`async`-функция **всегда возвращает промис**. Поэтому без `await` снаружи вы получите не число, а промис.

Ошибки ловит обычный `try/catch`: отклонённый промис превращается в исключение на строке с `await`. Но `return load(id)` внутри `try` без `await` отказ не поймает: функция завершится раньше. Пишите `return await load(id)`.

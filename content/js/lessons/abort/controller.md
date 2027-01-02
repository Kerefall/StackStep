Пользователь ушёл со страницы, а запрос ещё выполняется. Прервать промис снаружи нельзя, но операция может сама следить за **сигналом отмены**:

```js
const controller = new AbortController();
const { signal } = controller;

signal.addEventListener('abort', () => console.log('сигнал получен'));
console.log(signal.aborted);
controller.abort(new Error('пользователь ушёл'));
console.log(signal.aborted, signal.reason.message);
```

Вывод:

```text
false
сигнал получен
true пользователь ушёл
```

Контроллер остаётся у того, кто отменяет, а `signal` передают в операцию. Многие встроенные функции его понимают: `fetch(url, { signal })` прервёт запрос и отклонит промис. Один сигнал можно передать в несколько операций.

Для ограничения по времени есть готовый сигнал: `AbortSignal.timeout(5000)`.

В своей функции сделайте две вещи: проверьте `signal.aborted` в начале и подпишитесь на `abort`. При отмене отклоните промис с `signal.reason` и уберите за собой, например остановите таймер.

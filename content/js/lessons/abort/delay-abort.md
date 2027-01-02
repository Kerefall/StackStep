Напишите `delay(ms, signal)`. Промис исполняется через `ms` миллисекунд. Если сигнал уже отменён или отменён во время ожидания, промис отклоняется с `signal.reason`, а таймер останавливается. `signal` может отсутствовать.

```js
const controller = new AbortController();
const pause = delay(50, controller.signal).catch((error) => error.message);
controller.abort(new Error('хватит'));
pause // → 'хватит'
```

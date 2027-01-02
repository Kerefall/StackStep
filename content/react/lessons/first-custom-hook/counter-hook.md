Напишите `useCounter({ min, max, initial })`. По умолчанию `min` равен 0, `max` — `Infinity`, `initial` — 0. Хук возвращает объект `{ count, increment, decrement, reset }`:

- `increment` и `decrement` меняют счёт на 1, не выходя за границы;
- `reset` возвращает `initial`.

Вызов `useCounter()` без аргументов тоже должен работать. Компонент `Seats` уже использует хук.

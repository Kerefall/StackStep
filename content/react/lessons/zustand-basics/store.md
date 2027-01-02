**Zustand** — небольшая библиотека для общего состояния. Хранилище живёт вне компонентов, и оборачивать приложение поставщиком не нужно:

```jsx
import { create } from "zustand";

const useCounterStore = create((set) => ({
  count: 0,
  increment: () => set((state) => ({ count: state.count + 1 })),
  reset: () => set({ count: 0 }),
}));

function Counter() {
  const count = useCounterStore((state) => state.count);
  const increment = useCounterStore((state) => state.increment);
  return <button onClick={increment}>{count}</button>;
}
```

`create` получает функцию, которая возвращает начальное состояние вместе с действиями. Результат — хук. Ему передают **селектор**: функцию, которая выбирает нужный кусочек.

`set` принимает объект или функцию от прежнего состояния и **сливает** поля верхнего уровня: `set({ count: 0 })` не удалит `increment`. Вложенные объекты нужно копировать самим, как обычно.

Читать и менять хранилище можно и вне React: `useCounterStore.getState()` и `useCounterStore.setState(…)`.

Хранилище одно на всю страницу. Это удобно, но на сервере один модуль обслуживает многих пользователей. Там хранилище создают отдельно для каждого запроса.

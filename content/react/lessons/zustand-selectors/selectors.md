Компонент обновляется, когда меняется **результат селектора**. Поэтому от селектора зависит скорость:

```jsx
// Обновится при любом изменении хранилища
const { count } = useStore();

// Обновится только при изменении count
const count = useStore((state) => state.count);

// Обновится, только когда корзина станет пустой или перестанет ею быть
const isEmpty = useStore((state) => state.items.length === 0);
```

Результаты сравниваются через `Object.is`. Селектор, который каждый раз создаёт новый массив или объект, опасен: React увидит бесконечные изменения и остановится с ошибкой «Maximum update depth exceeded». Для таких случаев есть `useShallow`, он сравнивает содержимое на один уровень вглубь:

```jsx
import { useShallow } from "zustand/react/shallow";

const titles = useStore(useShallow((state) => state.items.map((i) => i.title)));
```

Ещё один частый помощник — `persist` из `zustand/middleware`. Он сохраняет хранилище в `localStorage`:

```jsx
const useSettings = create(
  persist((set) => ({ theme: "dark" }), { name: "settings" })
);
```

Действия в JSON не попадают, сохраняются только данные.

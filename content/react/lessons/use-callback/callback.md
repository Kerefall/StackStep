Обработчик, объявленный в компоненте, при каждом рендере новый. Для обычной кнопки это неважно. Но если он уходит в компонент с `memo`, сравнение props всегда найдёт отличие. `useCallback` возвращает прежнюю функцию, пока не изменились зависимости:

```jsx
import { memo, useCallback, useState } from "react";

const Row = memo(function Row({ item, onRemove }) {
  return <li>{item.title} <button onClick={() => onRemove(item.id)}>×</button></li>;
});

function List({ initial }) {
  const [items, setItems] = useState(initial);

  const handleRemove = useCallback((id) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  return <ul>{items.map((item) => <Row key={item.id} item={item} onRemove={handleRemove} />)}</ul>;
}
```

Заметьте функцию обновления: благодаря ей обработчик не читает `items`, и зависимостей нет. С `items.filter(…)` пришлось бы указать `[items]`, и ссылка менялась бы при каждом удалении.

`useCallback(fn, deps)` — то же, что `useMemo(() => fn, deps)`.

Сам по себе, без `memo` или зависимости эффекта, `useCallback` бесполезен: функция всё равно создаётся, просто потом отбрасывается.

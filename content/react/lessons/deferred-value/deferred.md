Переход удобен, если вы сами вызываете `set…`. А если значение пришло через props? Тогда возьмите его отложенную копию:

```jsx
import { memo, useDeferredValue } from "react";

const BigList = memo(function BigList({ query }) {
  // тысячи строк
});

function Results({ query }) {
  const deferredQuery = useDeferredValue(query);
  const isStale = query !== deferredQuery;
  return (
    <div style={{ opacity: isStale ? 0.5 : 1 }}>
      <BigList query={deferredQuery} />
    </div>
  );
}
```

При изменении `query` React делает два рендера. Первый — срочный, с прежним `deferredQuery`. Второй — фоновый, с новым; его можно прервать, если пришла следующая буква.

Чтобы срочный рендер был быстрым, список должен пропустить его. Для этого служит `memo`: компонент не вызывается, если props не изменились. Подробно о нём — в модуле о производительности.

Отличие от задержки по таймеру: нет фиксированной паузы. На быстром компьютере список обновится почти сразу, на медленном отстанет, но поле не застынет. Зато запросы к серверу `useDeferredValue` не сокращает, для них нужна задержка.

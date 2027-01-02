В React 19.3 стал стабильным компонент `ViewTransition`. Он анимирует появление, исчезновение и перемещение через браузерный View Transition API:

```jsx
import { startTransition, useState, ViewTransition } from "react";

export default function Notes() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => startTransition(() => setOpen(!open))}>
        Заметка
      </button>
      {open && (
        <ViewTransition>
          <p>Полить цветы</p>
        </ViewTransition>
      )}
    </>
  );
}
```

Без настроек получится плавное проявление. Вид анимации меняют классами через props `enter`, `exit`, `update` и обычным CSS.

Сработает он только для обновлений внутри перехода: `startTransition`, раскрытие `Suspense`, `useDeferredValue`. Обычный `setOpen` пройдёт без анимации. Если браузер не поддерживает API, изменение просто произойдёт сразу.

Пользователям, которые просят систему уменьшить движение, анимацию отключите через медиазапрос `prefers-reduced-motion`.

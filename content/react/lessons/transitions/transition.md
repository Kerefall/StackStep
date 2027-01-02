Пользователь переключил вкладку, а её содержимое готовится долго. Если обновление срочное, экран либо застынет, либо мигнёт заглушкой. Можно сказать React, что торопиться не нужно:

```jsx
import { useState, useTransition } from "react";

function Tabs() {
  const [tab, setTab] = useState("info");
  const [isPending, startTransition] = useTransition();

  function select(next) {
    startTransition(() => {
      setTab(next);
    });
  }

  return (
    <div style={{ opacity: isPending ? 0.6 : 1 }}>
      <button onClick={() => select("reviews")}>Отзывы</button>
      <TabContent tab={tab} />
    </div>
  );
}
```

Обновление внутри `startTransition` называют **переходом**. React готовит новый экран в фоне, а прежний остаётся видимым и реагирует на действия. Придёт что-то срочное, например ввод текста, — React прервёт переход и обслужит его первым. Если новый экран ждёт данных через `Suspense`, уже показанное содержимое не сменится заглушкой.

`isPending` истинно, пока переход не закончен.

Функция может быть асинхронной, такие переходы называют **действиями** (Actions). Но `set…` после `await` пока нужно снова обернуть в `startTransition`.

Значение поля ввода переходом обновлять нельзя: оно должно меняться сразу.

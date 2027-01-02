Список избранного должен пережить перезагрузку. Обернём хранилище в `persist`:

```jsx
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useDrafts = create(
  persist(
    (set) => ({
      text: "",
      setText: (text) => set({ text }),
    }),
    { name: "drafts" }
  )
);
```

Под ключом `drafts` в `localStorage` появится строка вида `{"state":{"text":"…"},"version":0}`. При запуске данные прочитаются сами.

Если структура хранилища изменится, старые данные у пользователей останутся. Тогда увеличьте `version` и напишите `migrate`, который превратит старый вид в новый.

Карточке товара нужно лишь знать, в избранном ли она. Селектор может использовать props: `useFavorites((s) => s.ids.includes(id))`. Результат логический, поэтому при отметке обновится одна карточка.

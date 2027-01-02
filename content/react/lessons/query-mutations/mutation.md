Чтение описывает `useQuery`, изменения — `useMutation`. Сама она ничего не запускает, вы вызываете `mutate` в обработчике:

```jsx
import { useMutation, useQueryClient } from "@tanstack/react-query";

function DeleteButton({ id }) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: (orderId) => deleteOrder(orderId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });

  return <button disabled={isPending} onClick={() => mutate(id)}>Удалить</button>;
}
```

После удаления список в кеше устарел. `invalidateQueries` помечает записи устаревшими и перезагружает те, что сейчас на экране. Ключ работает как начало: `["orders"]` затронет и `["orders", 1]`, и `["orders", { page: 2 }]`.

Верните промис из `onSuccess`, как здесь, и `isPending` останется истинным, пока список не обновится. Кнопка не мигнёт раньше времени.

Не копируйте `data` в `useState`, чтобы добавить туда запись: появятся две версии правды. Меняйте кеш: перезагрузкой или, если ответ сервера содержит готовые данные, через `queryClient.setQueryData`.

Мутации по умолчанию не повторяются: неизвестно, безопасно ли выполнить изменение дважды.

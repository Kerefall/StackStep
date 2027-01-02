Данные сервера — копия, которая устаревает. Вручную пришлось бы писать загрузку, ошибки, гонки, кеш и повторы. **TanStack Query** берёт это на себя:

```jsx
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

const queryClient = new QueryClient();

function Orders({ userId }) {
  const { data, isPending, isError } = useQuery({
    queryKey: ["orders", userId],
    queryFn: () => getOrders(userId),
  });

  if (isPending) return <p>Загрузка…</p>;
  if (isError) return <p role="alert">Не удалось загрузить</p>;
  return <ul>{data.map((o) => <li key={o.id}>{o.title}</li>)}</ul>;
}

// <QueryClientProvider client={queryClient}><Orders userId={1} /></QueryClientProvider>
```

`queryKey` — имя записи в кеше. Указывайте в нём всё, от чего зависит запрос: сменится `userId` — сменится ключ, и начнётся новая загрузка. Два компонента с одним ключом сделают один запрос.

`queryFn` возвращает промис и **должна бросить ошибку** при неудаче. Неудачный запрос повторяется три раза, и только потом появляется `isError`.

Данные сразу считаются устаревшими: при возвращении на вкладку или новом показе компонента библиотека покажет копию и тихо обновит её. Срок свежести задаёт `staleTime` в миллисекундах.

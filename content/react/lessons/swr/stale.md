Название **SWR** — сокращение от stale-while-revalidate: показать устаревшую копию и тем временем получить свежую. Библиотеку делает компания Vercel, автор Next.js.

```jsx
import useSWR from "swr";

const fetcher = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Ошибка " + response.status);
  return response.json();
};

function Profile({ id }) {
  const { data, error, isLoading, mutate } = useSWR(`/api/users/${id}`, fetcher);
  if (error) return <p role="alert">Ошибка</p>;
  if (isLoading) return <p>Загрузка…</p>;
  return <h2>{data.name} <button onClick={() => mutate()}>Обновить</button></h2>;
}
```

Первый аргумент — ключ, он же передаётся в `fetcher`. Если ключ `null`, запрос не выполняется: так ждут данных, от которых он зависит.

Вызов `mutate()` перечитывает данные. Для изменений есть отдельный хук `useSWRMutation`.

SWR меньше и проще. TanStack Query даёт больше: управление сроком жизни записей, групповое обновление по началу ключа, подробный инструмент отладки. Для приложения, которое в основном читает данные, хватит SWR. Если много изменений и связанных списков, удобнее TanStack Query.

Установка: `npm install swr`. В задачах пакет недоступен.

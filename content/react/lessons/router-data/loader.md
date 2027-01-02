Если страница сама загружает данные в эффекте, пользователь сначала видит пустую рамку, потом ожидание. React Router умеет начинать загрузку в момент перехода. Маршруты тогда описывают объектами:

```jsx
import { createBrowserRouter, useLoaderData } from "react-router";
import { RouterProvider } from "react-router/dom";

const router = createBrowserRouter([
  {
    path: "/users/:id",
    loader: ({ params }) => loadUser(params.id),
    Component: UserPage,
    ErrorBoundary: () => <p>Не удалось загрузить</p>,
  },
]);

function UserPage() {
  const user = useLoaderData();
  return <h1>{user.name}</h1>;
}

// <RouterProvider router={router} />
```

`loader` получает параметры адреса и возвращает данные или промис. Компонент появится, когда они готовы. Если `loader` бросит ошибку, сработает `ErrorBoundary` маршрута. Роутер создают один раз, вне компонентов.

Для изменений есть пара `action` и компонент `Form`: после успешного действия данные на странице загрузятся заново.

У React Router три режима. **Declarative** — `BrowserRouter` с `Routes`. **Data** — этот, с загрузчиками. **Framework** — полноценный фреймворк со сборкой и рендером на сервере, о нём позже.

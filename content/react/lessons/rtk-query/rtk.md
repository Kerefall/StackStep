В Redux Toolkit встроен инструмент для данных сервера — **RTK Query**. Здесь вы описываете весь API в одном месте, а хуки создаются сами:

```jsx
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const api = createApi({
  baseQuery: fetchBaseQuery({ baseUrl: "/api" }),
  tagTypes: ["Todo"],
  endpoints: (build) => ({
    getTodos: build.query({
      query: () => "/todos",
      providesTags: ["Todo"],
    }),
    addTodo: build.mutation({
      query: (title) => ({ url: "/todos", method: "POST", body: { title } }),
      invalidatesTags: ["Todo"],
    }),
  }),
});

export const { useGetTodosQuery, useAddTodoMutation } = api;
```

Вместо ключей здесь **метки**. Запрос сообщает, какие метки предоставляет, мутация — какие делает недействительными. После `addTodo` список перечитается сам.

К хранилищу подключают `api.reducer` и `api.middleware`.

Выбор прост. Проект уже на Redux Toolkit — берите RTK Query, вторая библиотека не нужна. Redux нет — не добавляйте его ради запросов, TanStack Query или SWR обойдутся дешевле.

Установка: `npm install @reduxjs/toolkit react-redux`. В задачах эти пакеты недоступны.

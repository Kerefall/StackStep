Вы знаете два режима React Router: с `Routes` и с загрузчиками. Третий, **Framework**, превращает его в полноценный фреймворк. Он вырос из Remix, и проекты Remix переводят именно на него.

```bash
npx create-react-router@latest my-app
```

Файл маршрута экспортирует всё, что к нему относится:

```jsx
// app/routes/course.jsx
import { Form, redirect } from "react-router";

export async function loader({ params }) {
  return { course: await db.course.find(params.id) }; // на сервере
}

export async function action({ request, params }) {
  const form = await request.formData();
  await db.comment.create(params.id, form.get("text"));
  return redirect(`/courses/${params.id}`);
}

export default function Course({ loaderData }) {
  return (
    <>
      <h1>{loaderData.course.title}</h1>
      <Form method="post"><input name="text" aria-label="Комментарий" /><button>Отправить</button></Form>
    </>
  );
}
```

`loader` и `action` работают на сервере, их код в браузер не попадает. Если данные нужно взять из браузера, есть `clientLoader`.

После `action` загрузчики страницы выполнятся снова, обновлять кеш руками не нужно. `Form` отправится даже до загрузки JavaScript, как обычная форма.

Сравните с Next.js: там основа — серверные компоненты и управляемый кеш, здесь — стандартные запросы и формы. Если приложение уже на React Router, переход на этот режим идёт постепенно.

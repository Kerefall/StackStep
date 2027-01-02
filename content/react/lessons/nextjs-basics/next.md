**Next.js** — фреймворк на React: маршруты, рендер на сервере, сборка, работа с картинками. Создать проект: `npx create-next-app@latest my-app`.

Адреса задаёт структура папки `app`:

```text
app/
  layout.jsx            общая рамка
  page.jsx              /
  courses/
    page.jsx            /courses
    [slug]/
      page.jsx          /courses/react
      loading.jsx       заглушка на время загрузки
      error.jsx         экран ошибки
```

```jsx
// app/courses/[slug]/page.jsx
import { notFound } from "next/navigation";
import { getCourse } from "@/lib/courses";

export default async function CoursePage({ params }) {
  const { slug } = await params;
  const course = await getCourse(slug);
  if (!course) notFound();
  return <h1>{course.title}</h1>;
}
```

Компоненты по умолчанию **серверные**, для интерактивных нужен `"use client"`. Параметры приходят промисом, поэтому `await params`. Ссылки делают компонентом `Link` из `next/link`.

Файл `loading.jsx` — это готовый `Suspense`, а `error.jsx` — граница ошибок, она обязана быть клиентской.

В старых проектах вместо `app` встречается папка `pages` с функциями `getServerSideProps` и `getStaticProps`. Она поддерживается, но новые возможности появляются в `app`.

В React Router опечатка в `to="/corses"` обнаружится, только когда кто-то нажмёт ссылку. **TanStack Router** строился вокруг TypeScript: неверный адрес или забытый параметр редактор подчеркнёт сразу.

```jsx
import {
  createRootRoute, createRoute, createRouter,
  Link, Outlet, RouterProvider,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({ component: () => <Outlet /> });

const courseRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/courses/$courseId",
  loader: ({ params }) => loadCourse(params.courseId),
  component: function CoursePage() {
    const course = courseRoute.useLoaderData();
    return <h1>{course.title}</h1>;
  },
});

const router = createRouter({ routeTree: rootRoute.addChildren([courseRoute]) });

// <Link to="/courses/$courseId" params={{ courseId: "1" }}>React</Link>
```

Параметр помечают знаком `$`. Чаще маршруты создают файлами в папке `src/routes`, а описание дерева собирает плагин для Vite.

Вторая сильная сторона — параметры после `?`. Их описывают схемой, и в компонент они приходят проверенными, с верными типами.

Попробовать локально: `npx @tanstack/cli create --router-only`. В задачах курса этот пакет недоступен.

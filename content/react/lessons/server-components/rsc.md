При обычном SSR код компонента всё равно отправляется в браузер для гидратации. **Серверные компоненты** (RSC) идут дальше: они выполняются только на сервере, а в браузер приходит готовый результат.

```jsx
// Course.jsx — серверный компонент
import { db } from "./db.js";
import LikeButton from "./LikeButton.jsx";

export default async function Course({ id }) {
  const course = await db.course.find(id);
  return (
    <article>
      <h1>{course.title}</h1>
      <LikeButton initialLikes={course.likes} />
    </article>
  );
}
```

```jsx
// LikeButton.jsx
"use client";
import { useState } from "react";

export default function LikeButton({ initialLikes }) {
  const [likes, setLikes] = useState(initialLikes);
  return <button onClick={() => setLikes(likes + 1)}>{likes}</button>;
}
```

Серверный компонент может быть `async` и обращаться к базе напрямую. Зато у него нет состояния, эффектов и обработчиков.

Строка `"use client"` отмечает **границу**: этот файл и всё, что он импортирует, попадёт в браузер. Ставьте её как можно ниже, у самих интерактивных частей.

Из серверного в клиентский передают только то, что можно переслать: строки, числа, объекты, промисы, готовый JSX. Обычную функцию передать нельзя.

Для работы RSC нужен фреймворк, например Next.js. В обычном проекте Vite все компоненты клиентские.

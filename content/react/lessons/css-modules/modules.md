Назовите файл `Card.module.css`, и сборщик сделает его классы локальными:

```css
/* Card.module.css */
.title { font-size: 20px; }
.highlighted { border-color: gold; }
```

```jsx
import styles from "./Card.module.css";

function Card({ title, highlighted, children }) {
  return (
    <article className={highlighted ? styles.highlighted : undefined}>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </article>
  );
}
```

В `styles` лежит объект: имя из файла и настоящее имя на странице, например `_title_1x9ab_1`. Второй файл с классом `.title` получит другое имя, и правила не пересекутся.

Внутри обычный CSS: медиазапросы, `:hover`, вложенность. При работе страницы ничего не вычисляется. Vite и Next.js понимают такие файлы без настройки.

Учтите две вещи. Опечатка `styles.titel` даст `undefined` без ошибки: класса просто не будет. А селекторы по тегам, например `h2 { … }`, в модуле остаются общими для страницы.

CSS Modules — спокойный выбор, если вы любите обычный CSS и не хотите новых зависимостей. Попробовать можно в локальном проекте Vite.

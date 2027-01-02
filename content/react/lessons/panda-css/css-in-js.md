Несколько лет был популярен **CSS-in-JS**: styled-components и Emotion позволяют писать стили в файле компонента. Удобно, но стили создаются во время работы страницы, что стоит времени и плохо сочетается с серверными компонентами. Авторы styled-components перевели проект в режим поддержки и не советуют его для новых приложений.

**Panda CSS** сохраняет удобство, но делает работу при сборке:

```jsx
import { css, cva } from "../styled-system/css";

const button = cva({
  base: { borderRadius: "md", px: "4", py: "2" },
  variants: {
    tone: {
      primary: { bg: "blue.600", color: "white" },
      quiet: { bg: "transparent", _hover: { bg: "gray.100" } },
    },
  },
  defaultVariants: { tone: "primary" },
});

function Toolbar() {
  return (
    <div className={css({ display: "flex", gap: "2" })}>
      <button className={button()}>Сохранить</button>
      <button className={button({ tone: "quiet" })}>Отмена</button>
    </div>
  );
}
```

Panda анализирует код, создаёт обычный CSS и папку `styled-system` с функциями и типами. Названия цветов и отступов проверяет TypeScript, а варианты компонента описаны в одном месте.

Выбирайте её, если нужны типы и своя дизайн-система, а длинные строки классов не нравятся. Tailwind распространённее, и примеров для него больше. Установка: `npm install -D @pandacss/dev`, затем `npx panda init`.

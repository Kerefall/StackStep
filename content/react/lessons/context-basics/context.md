Тема оформления нужна кнопке, а хранится в корне. Между ними пять компонентов, которые только передают её дальше. Это называют «пробросом props» (prop drilling). **Контекст** позволяет обойтись без посредников.

```jsx
import { createContext, useContext } from "react";

const ThemeContext = createContext("light"); // 1. создаём

function Button({ children }) {
  const theme = useContext(ThemeContext); // 3. читаем
  return <button className={theme}>{children}</button>;
}

export default function App() {
  return (
    <ThemeContext value="dark"> {/* 2. задаём */}
      <Toolbar />
    </ThemeContext>
  );
}
```

`useContext` ищет ближайший `ThemeContext` **выше** по дереву. Если его нет, вернёт значение из `createContext`.

Запись `<ThemeContext value>` появилась в React 19. В более старом коде вы увидите `<ThemeContext.Provider value>`, смысл тот же.

Когда `value` меняется, обновятся все компоненты, которые его читают.

Не спешите с контекстом. Если уровней два-три, обычные props понятнее: видно, откуда что пришло. А иногда достаточно передать готовую разметку через `children`, и посредникам вообще нечего знать. Контекст хорош для того, что нужно многим: тема, язык, текущий пользователь.

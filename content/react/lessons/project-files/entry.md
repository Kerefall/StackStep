В проекте Vite три важных файла. В `index.html` есть пустой элемент `<div id="root"></div>`. Файл `src/main.jsx` говорит React, что показать внутри него:

```jsx
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
```

`App` из `src/App.jsx` — **корневой компонент**, в нём лежат все остальные.

Пакетов два не случайно. `react` умеет описывать компоненты, `react-dom` переносит описание в браузер. На телефоне второй пакет заменяет React Native.

`StrictMode` помогает искать ошибки: при разработке он вызывает компоненты дважды, чтобы проявились скрытые побочные действия. Если `console.log` в компоненте сработал два раза, это он. В собранной версии повторных вызовов нет.

Компонентам обычно отводят по файлу. `export default` открывает компонент другим файлам, `import` его подключает.

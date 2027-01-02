Расставлять `memo`, `useMemo` и `useCallback` вручную утомительно, и ошибиться легко. **React Compiler** делает это при сборке: анализирует компоненты и добавляет запоминание сам. Первая стабильная версия вышла в октябре 2025 года.

В проекте Vite с плагином React версии 6 и новее:

```js
// npm install -D babel-plugin-react-compiler @rolldown/plugin-babel
import { defineConfig } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";

export default defineConfig({
  plugins: [react(), babel({ presets: [reactCompilerPreset()] })],
});
```

Можно сразу взять шаблон: `npm create vite@latest my-app -- --template react-compiler`.

Что меняется для вас:

- в новом коде ручное запоминание обычно не нужно;
- чистота компонентов и правила хуков становятся обязательными: код, который меняет props или читает ref при рендере, компилятор пропустит без оптимизации;
- старые `useMemo` можно оставить, удаляйте их осторожно и с проверкой.

`useMemo` и `useCallback` остаются для особых случаев, например чтобы точно управлять зависимостью эффекта. Отключить компилятор для одного компонента можно строкой `"use no memo"` в его начале.

Задачи этого курса выполняются без компилятора, поэтому ручное запоминание здесь работает как написано.

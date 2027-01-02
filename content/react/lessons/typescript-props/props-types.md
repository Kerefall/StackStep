**TypeScript** — это JavaScript с типами. Он находит ошибки до запуска: забытый prop, опечатку, строку вместо числа. Новые проекты на React чаще всего начинают с него: `npm create vite@latest my-app -- --template react-ts`. Файлы с разметкой имеют расширение `.tsx`.

```tsx
import type { ReactNode } from "react";

type CardProps = {
  title: string;
  price?: number;                 // необязательный
  size: "small" | "large";        // одно из значений
  onSelect: (id: string) => void; // функция
  children: ReactNode;            // любое содержимое
};

function Card({ title, price = 0, size, onSelect, children }: CardProps) {
  return <article className={size}>{title}: {price} {children}</article>;
}
```

Теперь `<Card title={5} size="big" />` подчеркнётся сразу: число вместо строки, неизвестный размер, забыт `onSelect`.

Объединение строк — самый полезный приём: редактор подскажет варианты, а опечатка не пройдёт.

Чтобы принять все атрибуты кнопки, возьмите готовый тип: `type ButtonProps = ComponentProps<"button"> & { variant?: "primary" | "ghost" }`.

Типы существуют только при разработке. При сборке они удаляются и данные с сервера не проверяют: для этого есть схемы вроде Zod.

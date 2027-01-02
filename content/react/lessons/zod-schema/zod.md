Данные приходят извне: из формы, с сервера, из `localStorage`. Их форму никто не гарантирует. Библиотека **Zod** позволяет описать ожидания один раз:

```jsx
import { z } from "zod";

const userSchema = z.object({
  name: z.string().trim().min(1, "Введите имя"),
  email: z.email("Неверная почта"),
  age: z.coerce.number().int().min(18, "Только с 18 лет"),
  site: z.url().optional(),
});

const result = userSchema.safeParse({ name: " Анна ", email: "a@b.ru", age: "20" });
if (result.success) {
  console.log(result.data); // { name: "Анна", email: "a@b.ru", age: 20 }
} else {
  console.log(result.error.issues);
}
```

`safeParse` не бросает ошибок, а возвращает результат с полем `success`. Есть и `parse`: он бросает исключение.

Берите данные из `result.data`, а не исходный объект: там пробелы срезаны, а строка из поля превращена в число через `z.coerce`. Лишние поля по умолчанию отбрасываются.

В `issues` у каждой проблемы есть `path` — путь к полю и `message`.

В TypeScript из схемы получают и тип: `type User = z.infer<typeof userSchema>`. Описание остаётся одно, разойтись тип и проверка не могут.

`z.email()` — запись Zod 4. В старом коде встретится `z.string().email()`.

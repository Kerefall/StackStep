Правила из прошлого урока можно отдать форме целиком. Связывает их `resolver` из пакета `@hookform/resolvers`:

```jsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(3, "Минимум 3 символа"),
  price: z.coerce.number().positive("Цена больше нуля"),
});

function ProductForm({ onSave }) {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { title: "", price: "" },
  });
  // поля: {...register("title")}, без правил
}
```

Правила в `register` больше не нужны. Функция из `handleSubmit` получит уже преобразованные данные: `price` придёт числом.

Ту же схему можно использовать на сервере, если он написан на JavaScript. Тогда обе проверки совпадут.

Проверку двух полей сразу пишут через `refine` у всего объекта, указав, куда положить ошибку:

```jsx
schema.refine((data) => data.password === data.repeat, {
  path: ["repeat"],
  message: "Пароли не совпадают",
});
```

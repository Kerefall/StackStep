Вы умеете передавать форме функцию в `action`. В Next.js она может выполняться **на сервере**, отдельный адрес API писать не нужно:

```jsx
// app/notes/actions.js
"use server";
import { revalidatePath } from "next/cache";
import { getUser } from "@/lib/auth";
import { db } from "@/lib/db";

export async function addNote(previous, formData) {
  const user = await getUser();
  if (!user) return { error: "Войдите в аккаунт" };

  const text = String(formData.get("text") ?? "").trim();
  if (text === "") return { error: "Введите текст" };

  await db.note.create({ userId: user.id, text });
  revalidatePath("/notes");
  return { error: null };
}
```

Клиентская форма подключает её знакомым способом: `useActionState(addNote, { error: null })`.

Строка `"use server"` превращает функции файла в точки входа, доступные по сети. Вызвать их может кто угодно, в обход вашей формы. Поэтому **каждая** проверяет права и данные сама. Не путайте: `"use server"` не делает компонент серверным, компоненты и так серверные.

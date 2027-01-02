Сообщение в чате появляется сразу, хотя сервер ещё не ответил. Это **оптимистичное обновление**: показываем ожидаемый итог, а при сбое возвращаем как было.

```jsx
import { useOptimistic, useState } from "react";

function Chat({ send }) {
  const [messages, setMessages] = useState([]);
  const [shown, addOptimistic] = useOptimistic(
    messages,
    (current, text) => [...current, { id: "temp", text, sending: true }]
  );

  async function submit(formData) {
    const text = formData.get("text");
    addOptimistic(text);
    const saved = await send(text);
    setMessages((current) => [...current, saved]);
  }
  // на экран выводим shown, а не messages
}
```

Первый аргумент — настоящее состояние. Второй — функция, которая добавляет к нему ожидаемое изменение.

Пока действие идёт, `shown` содержит временную версию. Когда оно закончится, React отбросит её и покажет настоящее состояние: при успехе там уже новое сообщение, при ошибке — прежний список. Откатывать руками ничего не нужно.

Вызывать `addOptimistic` можно только внутри действия: в `action` формы или в `startTransition`.

Приём хорош там, где успех почти гарантирован: лайки, отметки, сообщения. Для оплаты честнее показать ожидание.

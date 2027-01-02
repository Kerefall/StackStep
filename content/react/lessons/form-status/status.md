Кнопка отправки с индикатором нужна во всех формах. Чтобы не передавать ей флаг каждый раз, используйте хук из `react-dom`:

```jsx
import { useFormStatus } from "react-dom";

function SubmitButton({ children }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? "Отправляем…" : children}
    </button>
  );
}

function Feedback({ send }) {
  return (
    <form action={send}>
      <input name="text" aria-label="Отзыв" />
      <SubmitButton>Отправить</SubmitButton>
    </form>
  );
}
```

`useFormStatus` работает как контекст: находит ближайшую форму **выше** компонента, который его вызвал. Поэтому вызвать его в `Feedback` не получится: там форма ниже, и `pending` всегда будет `false`. Это самая частая ошибка.

Хук видит только отправки через `action`. С обычным `onSubmit` он об ожидании не узнает.

Кроме `pending`, он возвращает `data` — отправляемый `FormData`. С его помощью можно написать «Добавляем Анну…».

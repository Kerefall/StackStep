Форма входа должна показать «Неверный пароль» и заблокировать кнопку на время запроса. Хук `useActionState` связывает действие с состоянием:

```jsx
import { useActionState } from "react";

function LoginForm({ login }) {
  const [error, submit, isPending] = useActionState(
    async (previousError, formData) => {
      const result = await login(formData.get("password"));
      return result.ok ? null : "Неверный пароль";
    },
    null
  );

  return (
    <form action={submit}>
      <input type="password" name="password" aria-label="Пароль" />
      <button disabled={isPending}>Войти</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}
```

Хук принимает функцию и начальное состояние, возвращает три значения: текущее состояние, обёрнутое действие и флаг ожидания.

Функция получает **прежнее состояние первым аргументом**, `FormData` — вторым. Про первый легко забыть. То, что она вернёт, станет новым состоянием.

Если отправить форму несколько раз, вызовы выполнятся по очереди, каждый увидит результат предыдущего.

Форма очистится и тогда, когда вы вернули ошибку: для React это успешное завершение. Чтобы сохранить введённое, верните значения вместе с ошибкой и передайте их в `defaultValue`.

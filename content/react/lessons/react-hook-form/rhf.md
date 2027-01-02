Форма на двадцать полей, где ошибки появляются по мере ввода, обрастает кодом. Самая распространённая библиотека для этого — **React Hook Form**. Она опирается на неуправляемые поля, поэтому ввод не вызывает рендер всей формы.

```jsx
import { useForm } from "react-hook-form";

function Login({ onLogin }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { email: "" },
  });

  return (
    <form onSubmit={handleSubmit(onLogin)}>
      <input
        aria-label="Почта"
        {...register("email", { required: "Введите почту" })}
      />
      {errors.email && <p role="alert">{errors.email.message}</p>}
      <button disabled={isSubmitting}>Войти</button>
    </form>
  );
}
```

`register("email", правила)` возвращает props для поля: `name`, `ref`, `onChange`, `onBlur`. `handleSubmit` проверяет форму и вызовет вашу функцию, только если ошибок нет.

Правила: `required`, `minLength: { value, message }`, `pattern`, `validate`. По умолчанию первая проверка идёт при отправке, а затем при вводе.

Если чужой компонент не принимает `ref`, его подключают через `Controller`.

Для формы из двух полей хватит `action` и `useActionState`. Библиотека окупается, когда полей много, есть динамические списки и зависимые проверки.

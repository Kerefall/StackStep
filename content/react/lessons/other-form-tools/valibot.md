**Valibot** решает ту же задачу, что Zod, но устроен из маленьких функций. В сборку попадают только использованные, поэтому кода в браузер уходит меньше:

```jsx
import { Field, Form, useForm } from "@formisch/react";
import * as v from "valibot";

const schema = v.object({
  email: v.pipe(v.string(), v.email("Неверная почта")),
});

function Login({ onLogin }) {
  const form = useForm({ schema });
  return (
    <Form of={form} onSubmit={(output) => onLogin(output)}>
      <Field of={form} path={["email"]}>
        {(field) => (
          <>
            <input {...field.props} value={field.input ?? ""} aria-label="Почта" />
            {field.errors && <p role="alert">{field.errors[0]}</p>}
          </>
        )}
      </Field>
      <button>Войти</button>
    </Form>
  );
}
```

`v.pipe` пропускает значение через шаги по очереди. Проверяют данные через `v.safeParse(schema, data)`, результат лежит в `output`.

**Formisch** — молодая библиотека форм от автора Valibot: схема передаётся в `useForm` напрямую, без `resolver`. Она работает только с Valibot, а её сообщество намного меньше, чем у React Hook Form.

Здесь эти пакеты недоступны. Попробуйте локально: `npm install valibot @formisch/react`.

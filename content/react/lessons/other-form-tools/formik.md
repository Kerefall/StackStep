До React Hook Form самым популярным решением был **Formik**. Он хранит значения в состоянии React, то есть поля управляемые:

```jsx
import { useFormik } from "formik";

function Login({ onLogin }) {
  const formik = useFormik({
    initialValues: { email: "" },
    validate: (values) => (values.email ? {} : { email: "Введите почту" }),
    onSubmit: onLogin,
  });
  return (
    <form onSubmit={formik.handleSubmit}>
      <input name="email" aria-label="Почта"
        value={formik.values.email} onChange={formik.handleChange} />
      {formik.touched.email && formik.errors.email}
      <button>Войти</button>
    </form>
  );
}
```

Каждая буква вызывает рендер формы, на больших анкетах это заметно. Развивается библиотека вяло: между версиями 2.4.6 и 2.4.8 прошло полтора года. Работающую форму переписывать незачем, но для новой выбирайте другой инструмент.

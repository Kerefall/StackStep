import { useState } from "react";

function validate({ login, password }) {
  const errors = {};
  if (login.trim() === "") errors.login = "Введите логин";
  if (password.length < 8) errors.password = "Минимум 8 символов";
  return errors;
}

export default function SignUp({ onSubmit }) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const errors = validate({ login, password });
  const visible = submitted ? errors : {};

  function handleSubmit(event) {
    event.preventDefault();
    setSubmitted(true);
    if (Object.keys(errors).length === 0) onSubmit({ login, password });
  }

  return (
    <form noValidate onSubmit={handleSubmit}>
      <label>
        Логин{" "}
        <input
          value={login}
          aria-invalid={Boolean(visible.login)}
          aria-describedby={visible.login ? "login-error" : undefined}
          onChange={(e) => setLogin(e.target.value)}
        />
      </label>
      {visible.login && <p id="login-error" role="alert">{visible.login}</p>}
      <label>
        Пароль{" "}
        <input
          type="password"
          value={password}
          aria-invalid={Boolean(visible.password)}
          aria-describedby={visible.password ? "password-error" : undefined}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      {visible.password && <p id="password-error" role="alert">{visible.password}</p>}
      <button>Создать</button>
    </form>
  );
}

export function Preview() {
  return <SignUp onSubmit={(data) => console.log("Отправлено", data.login)} />;
}

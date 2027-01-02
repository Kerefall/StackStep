import { useRef } from "react";

function TextField({ label, ref, ...rest }) {
  return (
    <label>
      {label} <input ref={ref} {...rest} />
    </label>
  );
}

export default function LoginForm({ onLogin }) {
  const loginRef = useRef(null);

  function handleSubmit(event) {
    event.preventDefault();
    const { value } = loginRef.current;
    if (value === "") {
      loginRef.current.focus();
      return;
    }
    onLogin(value);
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField label="Логин" ref={loginRef} />
      <button>Войти</button>
    </form>
  );
}

export function Preview() {
  return <LoginForm onLogin={(login) => console.log("Вход:", login)} />;
}

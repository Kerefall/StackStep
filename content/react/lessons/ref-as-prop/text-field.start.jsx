import { useRef } from "react";

function TextField({ label }) {
  return (
    <label>
      {label} <input />
    </label>
  );
}

export default function LoginForm({ onLogin }) {
  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <form onSubmit={handleSubmit}>
      <TextField label="Логин" />
      <button>Войти</button>
    </form>
  );
}

export function Preview() {
  return <LoginForm onLogin={(login) => console.log("Вход:", login)} />;
}

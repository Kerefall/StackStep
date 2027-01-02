import { useState } from "react";

function validate({ login, password }) {
  return {};
}

export default function SignUp({ onSubmit }) {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");

  return (
    <form noValidate>
      <label>
        Логин <input value={login} onChange={(e) => setLogin(e.target.value)} />
      </label>
      <label>
        Пароль <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button>Создать</button>
    </form>
  );
}

export function Preview() {
  return <SignUp onSubmit={(data) => console.log("Отправлено", data.login)} />;
}

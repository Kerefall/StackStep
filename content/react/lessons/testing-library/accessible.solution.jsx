import { useState } from "react";

export default function Subscribe({ onClose }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <div>
      <button aria-label="Закрыть" onClick={onClose}>×</button>
      <label>
        Почта <input value={email} onChange={(event) => setEmail(event.target.value)} />
      </label>
      <button onClick={() => setDone(true)}>Подписаться</button>
      {done && <div role="status">Письмо отправлено на {email}</div>}
    </div>
  );
}

export function Preview() {
  return <Subscribe onClose={() => console.log("закрыто")} />;
}

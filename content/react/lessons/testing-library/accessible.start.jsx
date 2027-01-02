import { useState } from "react";

export default function Subscribe({ onClose }) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  return (
    <div>
      <div onClick={onClose}>×</div>
      <span>Почта</span>
      <input value={email} onChange={(event) => setEmail(event.target.value)} />
      <div className="button" onClick={() => setDone(true)}>Подписаться</div>
      {done && <div>Письмо отправлено на {email}</div>}
    </div>
  );
}

export function Preview() {
  return <Subscribe onClose={() => console.log("закрыто")} />;
}

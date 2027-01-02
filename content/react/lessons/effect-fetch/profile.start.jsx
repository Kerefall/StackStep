import { useEffect, useState } from "react";

export default function Profile({ userId, loadUser }) {
  const [state, setState] = useState({ status: "loading" });

  return <p>Загрузка…</p>;
}

const names = { 1: "Анна", 2: "Борис" };
function fakeLoad(id) {
  return new Promise((resolve) => setTimeout(() => resolve({ name: names[id] }), 500));
}

export function Preview() {
  const [id, setId] = useState(1);
  return (
    <>
      <button onClick={() => setId(id === 1 ? 2 : 1)}>Другой профиль</button>
      <Profile userId={id} loadUser={fakeLoad} />
    </>
  );
}

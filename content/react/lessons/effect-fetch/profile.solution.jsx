import { useEffect, useState } from "react";

export default function Profile({ userId, loadUser }) {
  const [state, setState] = useState({ status: "loading" });

  useEffect(() => {
    let ignore = false;
    setState({ status: "loading" });
    loadUser(userId)
      .then((user) => {
        if (!ignore) setState({ status: "success", user });
      })
      .catch(() => {
        if (!ignore) setState({ status: "error" });
      });
    return () => {
      ignore = true;
    };
  }, [userId, loadUser]);

  if (state.status === "loading") return <p>Загрузка…</p>;
  if (state.status === "error") return <p role="alert">Не удалось загрузить</p>;
  return <h2>{state.user.name}</h2>;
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

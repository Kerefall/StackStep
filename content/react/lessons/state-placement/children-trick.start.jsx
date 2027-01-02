import { useState } from "react";

export const stats = { footer: 0 };

function HeavyFooter() {
  stats.footer++;
  return <footer>Подвал</footer>;
}

export default function Page() {
  const [name, setName] = useState("");
  return (
    <main>
      <label>
        Имя <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <p>Привет, {name}!</p>
      <HeavyFooter />
    </main>
  );
}

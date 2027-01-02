import { useState } from "react";

export const stats = { footer: 0 };

function HeavyFooter() {
  stats.footer++;
  return <footer>Подвал</footer>;
}

function Hello() {
  const [name, setName] = useState("");
  return (
    <>
      <label>
        Имя <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <p>Привет, {name}!</p>
    </>
  );
}

export default function Page() {
  return (
    <main>
      <Hello />
      <HeavyFooter />
    </main>
  );
}

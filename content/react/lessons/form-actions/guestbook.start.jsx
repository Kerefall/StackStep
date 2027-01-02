import { useState } from "react";

export default function GuestBook({ save }) {
  const [entries, setEntries] = useState([]);

  return (
    <div>
      <form>
        <label>Имя <input name="name" /></label>
        <label>Сообщение <input name="text" /></label>
        <button>Оставить</button>
      </form>
      <ul></ul>
    </div>
  );
}

let nextId = 1;
const fakeSave = async (name, text) => ({ id: nextId++, name, text });

export function Preview() {
  return <GuestBook save={fakeSave} />;
}

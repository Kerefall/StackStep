import { useState } from "react";

export default function GuestBook({ save }) {
  const [entries, setEntries] = useState([]);

  async function submit(formData) {
    const entry = await save(formData.get("name"), formData.get("text"));
    setEntries((current) => [entry, ...current]);
  }

  return (
    <div>
      <form action={submit}>
        <label>Имя <input name="name" /></label>
        <label>Сообщение <input name="text" /></label>
        <button>Оставить</button>
      </form>
      <ul>
        {entries.map((entry) => (
          <li key={entry.id}>{entry.name}: {entry.text}</li>
        ))}
      </ul>
    </div>
  );
}

let nextId = 1;
const fakeSave = async (name, text) => ({ id: nextId++, name, text });

export function Preview() {
  return <GuestBook save={fakeSave} />;
}

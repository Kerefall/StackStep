import { Activity, useState } from "react";

function Note() {
  const [text, setText] = useState("");
  return (
    <label>
      Заметка <input value={text} onChange={(event) => setText(event.target.value)} />
    </label>
  );
}

export default function Tabs() {
  const [tab, setTab] = useState("note");
  return (
    <div>
      <button onClick={() => setTab("note")}>Заметка</button>
      <button onClick={() => setTab("help")}>Помощь</button>
      {tab === "note" && <section><Note /></section>}
      {tab === "help" && <section>Спросите в чате</section>}
    </div>
  );
}

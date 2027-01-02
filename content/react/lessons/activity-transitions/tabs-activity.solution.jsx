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
      <Activity mode={tab === "note" ? "visible" : "hidden"}>
        <section><Note /></section>
      </Activity>
      <Activity mode={tab === "help" ? "visible" : "hidden"}>
        <section>Спросите в чате</section>
      </Activity>
    </div>
  );
}

import { useState } from "react";

export default function Reveal({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(!open)}>{title}</button>
      {open && <div className="panel">{children}</div>}
    </div>
  );
}

export function Preview() {
  return <Reveal title="Подробности"><a href="#more">Читать</a></Reveal>;
}

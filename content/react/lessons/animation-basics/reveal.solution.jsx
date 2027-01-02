import { useState } from "react";

export default function Reveal({ title, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>{title}</button>
      <div className="panel" data-open={open} inert={!open}>{children}</div>
    </div>
  );
}

export function Preview() {
  return <Reveal title="Подробности"><a href="#more">Читать</a></Reveal>;
}

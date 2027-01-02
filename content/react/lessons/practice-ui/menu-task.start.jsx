import { useEffect, useRef, useState } from "react";

export default function ActionMenu({ label, items }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  return (
    <div>
      <button ref={buttonRef}>{label}</button>
    </div>
  );
}

export function Preview() {
  return (
    <ActionMenu
      label="Действия"
      items={[
        { id: "copy", label: "Копировать", onSelect: () => console.log("копия") },
        { id: "remove", label: "Удалить", onSelect: () => console.log("удалено") },
      ]}
    />
  );
}

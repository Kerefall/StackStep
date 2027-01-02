import { useEffect, useRef, useState } from "react";

export default function ActionMenu({ label, items }) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (open) menuRef.current.querySelector("button")?.focus();
  }, [open]);

  function close() {
    setOpen(false);
    buttonRef.current.focus();
  }

  function handleKeyDown(event) {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const options = [...menuRef.current.querySelectorAll("button")];
    const index = options.indexOf(document.activeElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    options[(index + step + options.length) % options.length].focus();
  }

  return (
    <div>
      <button
        ref={buttonRef}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {label}
      </button>
      {open && (
        <div role="menu" aria-label={label} ref={menuRef} onKeyDown={handleKeyDown}>
          {items.map((item) => (
            <button
              key={item.id}
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                item.onSelect();
                close();
              }}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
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

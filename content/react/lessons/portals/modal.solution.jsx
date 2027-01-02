import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function Modal({ title, onClose, children }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title}>
      {children}
      <button onClick={onClose}>Отмена</button>
    </div>,
    document.body
  );
}

export default function DeleteButton({ onDelete }) {
  const [open, setOpen] = useState(false);

  function confirm() {
    onDelete();
    setOpen(false);
  }

  return (
    <>
      <button onClick={() => setOpen(true)}>Удалить</button>
      {open && (
        <Modal title="Удалить файл?" onClose={() => setOpen(false)}>
          <p>Вернуть его не получится</p>
          <button onClick={confirm}>Да</button>
        </Modal>
      )}
    </>
  );
}

export function Preview() {
  return <DeleteButton onDelete={() => console.log("Удалено")} />;
}

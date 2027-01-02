import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function Modal({ title, onClose, children }) {
  return null;
}

export default function DeleteButton({ onDelete }) {
  return <button>Удалить</button>;
}

export function Preview() {
  return <DeleteButton onDelete={() => console.log("Удалено")} />;
}

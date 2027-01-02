import { useState, useTransition } from "react";

export default function SaveButton({ save }) {
  const [count, setCount] = useState(0);

  return <button>Сохранить</button>;
}

const fakeSave = () => new Promise((resolve) => setTimeout(resolve, 700));

export function Preview() {
  return <SaveButton save={fakeSave} />;
}

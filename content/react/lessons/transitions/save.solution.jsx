import { useState, useTransition } from "react";

export default function SaveButton({ save }) {
  const [count, setCount] = useState(0);
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    startTransition(async () => {
      await save();
      startTransition(() => {
        setCount((n) => n + 1);
      });
    });
  }

  return (
    <div>
      <button disabled={isPending} onClick={handleClick}>
        {isPending ? "Сохраняем…" : "Сохранить"}
      </button>
      {count > 0 && <p>Сохранено раз: {count}</p>}
    </div>
  );
}

const fakeSave = () => new Promise((resolve) => setTimeout(resolve, 700));

export function Preview() {
  return <SaveButton save={fakeSave} />;
}

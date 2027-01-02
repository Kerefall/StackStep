import { useEffect, useState } from "react";

export default function StepTimer({ step }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCount((current) => current + step);
    }, 20);
    return () => clearInterval(id);
  }, [step]);

  return <p>Счёт: {count}</p>;
}

export function Preview() {
  return <StepTimer step={1} />;
}

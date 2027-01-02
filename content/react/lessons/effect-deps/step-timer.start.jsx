import { useEffect, useState } from "react";

export default function StepTimer({ step }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setCount(count + step);
    }, 20);
    return () => clearInterval(id);
  }, []);

  return <p>Счёт: {count}</p>;
}

export function Preview() {
  return <StepTimer step={1} />;
}

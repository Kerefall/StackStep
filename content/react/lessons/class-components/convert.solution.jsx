import { useEffect, useState } from "react";

export default function Toggle({ label }) {
  const [on, setOn] = useState(false);

  useEffect(() => {
    document.title = label + (on ? ": да" : ": нет");
    return () => {
      document.title = "StackStep";
    };
  }, [label, on]);

  return (
    <button aria-pressed={on} onClick={() => setOn((value) => !value)}>
      {label}
    </button>
  );
}

export function Preview() {
  return <Toggle label="Звук" />;
}

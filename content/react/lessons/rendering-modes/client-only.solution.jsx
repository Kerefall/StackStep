import { useEffect, useState } from "react";

export default function LocalDate({ timestamp, format }) {
  const [text, setText] = useState(null);

  useEffect(() => {
    setText(format(timestamp));
  }, [timestamp, format]);

  return <time>{text ?? new Date(timestamp).toISOString()}</time>;
}

const local = (value) => new Date(value).toLocaleString("ru");

export function Preview() {
  return <LocalDate timestamp={0} format={local} />;
}

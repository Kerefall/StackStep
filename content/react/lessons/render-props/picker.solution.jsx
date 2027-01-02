import { useState } from "react";

export default function Picker({ items, children }) {
  const [selectedId, setSelectedId] = useState(null);
  return (
    <ul>
      {items.map((item) => {
        const isSelected = item.id === selectedId;
        return (
          <li key={item.id}>
            <button aria-pressed={isSelected} onClick={() => setSelectedId(item.id)}>
              {children(item, isSelected)}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const sizes = [{ id: "s", label: "Малый" }, { id: "l", label: "Большой" }];

export function Preview() {
  return (
    <Picker items={sizes}>
      {(size, isSelected) => <>{isSelected ? "✓ " : ""}{size.label}</>}
    </Picker>
  );
}

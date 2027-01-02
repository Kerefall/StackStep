import { useState } from "react";

export default function Picker({ items, children }) {
  return <ul></ul>;
}

const sizes = [{ id: "s", label: "Малый" }, { id: "l", label: "Большой" }];

export function Preview() {
  return (
    <Picker items={sizes}>
      {(size, isSelected) => <>{isSelected ? "✓ " : ""}{size.label}</>}
    </Picker>
  );
}

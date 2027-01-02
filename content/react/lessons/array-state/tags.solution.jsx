import { useState } from "react";

export const startTags = [
  { id: 1, text: "react", pinned: false },
  { id: 2, text: "css", pinned: true },
];

export default function Tags() {
  const [tags, setTags] = useState(startTags);
  const [nextId, setNextId] = useState(3);

  function add() {
    setTags([...tags, { id: nextId, text: "тег " + nextId, pinned: false }]);
    setNextId(nextId + 1);
  }

  function remove(id) {
    setTags(tags.filter((tag) => tag.id !== id));
  }

  function togglePin(id) {
    setTags(tags.map((tag) =>
      tag.id === id ? { ...tag, pinned: !tag.pinned } : tag
    ));
  }

  return (
    <div>
      <ul>
        {tags.map((tag) => (
          <li key={tag.id}>
            <span>{tag.pinned ? "★ " : ""}{tag.text}</span>
            <button aria-label={`Закрепить ${tag.text}`} onClick={() => togglePin(tag.id)}>★</button>
            <button aria-label={`Удалить ${tag.text}`} onClick={() => remove(tag.id)}>×</button>
          </li>
        ))}
      </ul>
      <button onClick={add}>Добавить</button>
    </div>
  );
}

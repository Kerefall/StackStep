export default function Questions({ items }) {
  return (
    <ol>
      {items.map((item, index) => (
        <li key={index}>
          <label>
            {item.text} <input />
          </label>
        </li>
      ))}
    </ol>
  );
}

const sample = [
  { id: "a", text: "Ваше имя?" },
  { id: "b", text: "Ваш город?" },
];

export function Preview() {
  return <Questions items={sample} />;
}

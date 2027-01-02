export default function Team({ members }) {
  return (
    <ul>
      <li>Участник</li>
    </ul>
  );
}

const sample = [
  { id: 1, name: "Яна", active: true },
  { id: 2, name: "Борис", active: false },
  { id: 3, name: "Анна", active: true },
];

export function Preview() {
  return <Team members={sample} />;
}

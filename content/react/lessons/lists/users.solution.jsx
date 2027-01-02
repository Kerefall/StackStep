export default function Team({ members }) {
  const active = members
    .filter((member) => member.active)
    .toSorted((a, b) => a.name.localeCompare(b.name, "ru"));
  if (active.length === 0) return <p>Никого нет</p>;
  return (
    <ul>
      {active.map((member) => (
        <li key={member.id}>{member.name}</li>
      ))}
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

export default function Ranking({ players }) {
  const sorted = players.toSorted((a, b) => b.score - a.score);
  return (
    <ul>
      {sorted.map((player, index) => (
        <li key={player.id}>{index + 1}. {player.name} — {player.score}</li>
      ))}
    </ul>
  );
}

const sample = [
  { id: 1, name: "Борис", score: 70 },
  { id: 2, name: "Анна", score: 90 },
];

export function Preview() {
  return <Ranking players={sample} />;
}

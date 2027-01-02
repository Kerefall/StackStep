let place = 0;

export default function Ranking({ players }) {
  players.sort((a, b) => b.score - a.score);
  return (
    <ul>
      {players.map((player) => {
        place = place + 1;
        return <li key={player.id}>{place}. {player.name} — {player.score}</li>;
      })}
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

export default function playerReducer(state, action) {
  return state;
}

export function Preview() {
  const next = playerReducer(
    { track: "A", playing: false, volume: 50 },
    { type: "toggled" }
  );
  return <pre>{JSON.stringify(next, null, 2)}</pre>;
}

export default function playerReducer(state, action) {
  switch (action.type) {
    case "toggled":
      return { ...state, playing: !state.playing };
    case "track_selected":
      return { ...state, track: action.track, playing: true };
    case "volume_changed":
      return {
        ...state,
        volume: Math.min(100, Math.max(0, state.volume + action.delta)),
      };
    default:
      throw new Error("Неизвестное действие: " + action.type);
  }
}

export function Preview() {
  const next = playerReducer(
    { track: "A", playing: false, volume: 50 },
    { type: "toggled" }
  );
  return <pre>{JSON.stringify(next, null, 2)}</pre>;
}

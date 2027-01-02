import { useReducer } from "react";

function reducer(state, action) {
  switch (action.type) {
    case "added":
      return { seats: Math.min(5, state.seats + 1) };
    case "removed":
      return { seats: Math.max(1, state.seats - 1) };
    case "reset":
      return { seats: 1 };
    default:
      throw new Error("Неизвестное действие: " + action.type);
  }
}

export default function Booking() {
  const [state, dispatch] = useReducer(reducer, { seats: 1 });
  return (
    <div>
      <p>Мест: {state.seats}</p>
      <button disabled={state.seats === 1} onClick={() => dispatch({ type: "removed" })}>−</button>
      <button onClick={() => dispatch({ type: "added" })}>+</button>
      <button onClick={() => dispatch({ type: "reset" })}>Сбросить</button>
      {state.seats === 5 && <p>Это максимум</p>}
    </div>
  );
}

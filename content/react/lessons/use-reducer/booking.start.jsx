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
  return (
    <div>
      <p>Мест: 1</p>
      <button>−</button>
      <button>+</button>
      <button>Сбросить</button>
    </div>
  );
}

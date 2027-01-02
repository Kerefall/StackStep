Редьюсер готов, осталось подключить его. Хук `useReducer` принимает функцию и начальное состояние, а возвращает текущее состояние и `dispatch`:

```jsx
import { useReducer } from "react";

function reducer(state, action) {
  switch (action.type) {
    case "next":
      return { step: state.step + 1 };
    case "restarted":
      return { step: 1 };
    default:
      throw new Error("Неизвестное действие: " + action.type);
  }
}

export default function Wizard() {
  const [state, dispatch] = useReducer(reducer, { step: 1 });
  return (
    <>
      <p>Шаг {state.step}</p>
      <button onClick={() => dispatch({ type: "next" })}>Дальше</button>
      <button onClick={() => dispatch({ type: "restarted" })}>Сначала</button>
    </>
  );
}
```

`dispatch(action)` передаёт действие редьюсеру, и React показывает результат. Компонент сообщает, что случилось, а правила остаются в редьюсере.

Что выбрать? `useState` проще и подходит для большинства случаев. Переходите на `useReducer`, если несколько полей меняются вместе, одно действие приходит из разных мест или правила хочется проверять отдельно. В одном компоненте можно держать оба хука.

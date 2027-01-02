import { useState } from "react";

export default function Todo() {
  const [tasks, setTasks] = useState([]);

  return (
    <section>
      <form>
        <label>
          Новое дело <input />
        </label>
        <button>Добавить</button>
      </form>
      <p>Осталось: 0</p>
      <ul></ul>
    </section>
  );
}

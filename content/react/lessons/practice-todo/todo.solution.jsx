import { useState } from "react";

export default function Todo() {
  const [tasks, setTasks] = useState([]);
  const [text, setText] = useState("");
  const [onlyActive, setOnlyActive] = useState(false);

  const left = tasks.filter((task) => !task.done).length;
  const visible = onlyActive ? tasks.filter((task) => !task.done) : tasks;

  function handleSubmit(event) {
    event.preventDefault();
    const title = text.trim();
    if (title === "") return;
    setTasks([...tasks, { id: crypto.randomUUID(), title, done: false }]);
    setText("");
  }

  function toggle(id) {
    setTasks(tasks.map((task) => (task.id === id ? { ...task, done: !task.done } : task)));
  }

  function remove(id) {
    setTasks(tasks.filter((task) => task.id !== id));
  }

  return (
    <section>
      <form onSubmit={handleSubmit}>
        <label>
          Новое дело <input value={text} onChange={(event) => setText(event.target.value)} />
        </label>
        <button>Добавить</button>
      </form>
      <label>
        <input
          type="checkbox"
          checked={onlyActive}
          onChange={(event) => setOnlyActive(event.target.checked)}
        />{" "}
        Только активные
      </label>
      <p>Осталось: {left}</p>
      <ul>
        {visible.map((task) => (
          <li key={task.id}>
            <label>
              <input type="checkbox" checked={task.done} onChange={() => toggle(task.id)} />{" "}
              {task.title}
            </label>
            <button aria-label={`Удалить ${task.title}`} onClick={() => remove(task.id)}>×</button>
          </li>
        ))}
      </ul>
    </section>
  );
}

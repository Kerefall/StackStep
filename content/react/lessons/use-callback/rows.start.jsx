import { memo, useCallback, useState } from "react";

export const rendered = [];

const Row = memo(function Row({ task, onToggle }) {
  rendered.push(task.title);
  return (
    <li>
      <label>
        <input type="checkbox" checked={task.done} onChange={() => onToggle(task.id)} /> {task.title}
      </label>
    </li>
  );
});

const initialTasks = [
  { id: 1, title: "Чай", done: false },
  { id: 2, title: "Хлеб", done: false },
  { id: 3, title: "Сыр", done: false },
];

export default function Tasks() {
  const [tasks, setTasks] = useState(initialTasks);

  function handleToggle(id) {
    setTasks(tasks.map((task) => ({ ...task, done: task.id === id ? !task.done : task.done })));
  }

  return (
    <ul>
      {tasks.map((task) => <Row key={task.id} task={task} onToggle={handleToggle} />)}
    </ul>
  );
}

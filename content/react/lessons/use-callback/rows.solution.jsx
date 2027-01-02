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

  const handleToggle = useCallback((id) => {
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, done: !task.done } : task))
    );
  }, []);

  return (
    <ul>
      {tasks.map((task) => <Row key={task.id} task={task} onToggle={handleToggle} />)}
    </ul>
  );
}

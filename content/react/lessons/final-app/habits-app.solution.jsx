import { useEffect, useReducer, useState } from "react";

function habitsReducer(habits, action) {
  switch (action.type) {
    case "added": {
      const title = action.title.trim();
      return title ? [...habits, { id: action.id, title, days: [] }] : habits;
    }
    case "toggled":
      return habits.map((habit) => {
        if (habit.id !== action.id) return habit;
        const days = habit.days.includes(action.day)
          ? habit.days.filter((day) => day !== action.day)
          : [...habit.days, action.day];
        return { ...habit, days };
      });
    case "removed":
      return habits.filter((habit) => habit.id !== action.id);
    default:
      throw new Error("Неизвестное действие: " + action.type);
  }
}

function getStreak(days, today) {
  let day = days.includes(today) ? today : today - 1;
  let streak = 0;
  while (days.includes(day)) {
    streak++;
    day--;
  }
  return streak;
}

function readHabits(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? [];
  } catch {
    return [];
  }
}

function HabitForm({ onAdd }) {
  const [title, setTitle] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    onAdd(title);
    setTitle("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <label>
        Новая привычка <input value={title} onChange={(event) => setTitle(event.target.value)} />
      </label>
      <button>Добавить</button>
    </form>
  );
}

function HabitItem({ habit, today, onToggle, onRemove }) {
  return (
    <li>
      <label>
        <input type="checkbox" checked={habit.days.includes(today)} onChange={onToggle} />{" "}
        {habit.title}
      </label>
      <p>Серия: {getStreak(habit.days, today)}</p>
      <button aria-label={`Удалить ${habit.title}`} onClick={onRemove}>×</button>
    </li>
  );
}

export default function App({ today }) {
  const [habits, dispatch] = useReducer(habitsReducer, "habits", readHabits);

  useEffect(() => {
    localStorage.setItem("habits", JSON.stringify(habits));
  }, [habits]);

  const doneToday = habits.filter((habit) => habit.days.includes(today)).length;

  return (
    <main>
      <h1>Привычки</h1>
      <HabitForm
        onAdd={(title) => dispatch({ type: "added", id: crypto.randomUUID(), title })}
      />
      {habits.length === 0 ? (
        <p>Добавьте первую привычку</p>
      ) : (
        <>
          <p>Сегодня: {doneToday} из {habits.length}</p>
          <ul>
            {habits.map((habit) => (
              <HabitItem
                key={habit.id}
                habit={habit}
                today={today}
                onToggle={() => dispatch({ type: "toggled", id: habit.id, day: today })}
                onRemove={() => dispatch({ type: "removed", id: habit.id })}
              />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}

export function Preview() {
  return <App today={20} />;
}

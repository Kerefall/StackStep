function habitsReducer(habits, action) {
  switch (action.type) {
    case "added": {
      const title = action.title.trim();
      if (title === "") return habits;
      return [...habits, { id: action.id, title, days: [] }];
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
  const done = new Set(days);
  let day = done.has(today) ? today : today - 1;
  let streak = 0;
  while (done.has(day)) {
    streak++;
    day--;
  }
  return streak;
}

export default function Demo() {
  return <p>Серия: {getStreak([18, 19], 20)}</p>;
}

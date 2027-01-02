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

export default function App({ today }) {
  return (
    <main>
      <h1>Привычки</h1>
    </main>
  );
}

export function Preview() {
  return <App today={20} />;
}

function habitsReducer(habits, action) {
  return habits;
}

function getStreak(days, today) {
  return 0;
}

export default function Demo() {
  return <p>Серия: {getStreak([18, 19], 20)}</p>;
}

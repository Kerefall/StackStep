const base = Object.freeze([
  Object.freeze({ id: "a", title: "Читать", days: Object.freeze([19]) }),
  Object.freeze({ id: "b", title: "Бег", days: Object.freeze([]) }),
]);
await test("добавление", () => {
  assertEqual(habitsReducer([], { type: "added", id: "x", title: " Сон " }), [{ id: "x", title: "Сон", days: [] }]);
  assertEqual(habitsReducer(base, { type: "added", id: "x", title: "  " }).length, 2);
});
await test("отметка и снятие", () => {
  const next = habitsReducer(base, { type: "toggled", id: "a", day: 20 });
  assertEqual(next[0].days, [19, 20]);
  assert(next[1] === base[1], "другие привычки не должны копироваться");
  assertEqual(habitsReducer(next, { type: "toggled", id: "a", day: 19 })[0].days, [20]);
});
await test("удаление и ошибка", () => {
  assertEqual(habitsReducer(base, { type: "removed", id: "a" }).map((h) => h.id), ["b"]);
  let failed = false;
  try { habitsReducer(base, { type: "?" }); } catch { failed = true; }
  assert(failed, "нужен throw");
});
await test("серии", () => {
  assertEqual(getStreak([18, 19, 20], 20), 3);
  assertEqual(getStreak([18, 19], 20), 2);
  assertEqual(getStreak([17, 18], 20), 0);
  assertEqual(getStreak([20], 20), 1);
  assertEqual(getStreak([20, 16, 19, 17], 20), 2);
  assertEqual(getStreak([], 20), 0);
});

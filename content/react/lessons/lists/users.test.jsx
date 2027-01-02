const people = [
  { id: 1, name: "Яна", active: true },
  { id: 2, name: "Борис", active: false },
  { id: 3, name: "Анна", active: true },
];
await test("активные по алфавиту", () => {
  render(<Team members={people} />);
  assertEqual(screen.getAllByRole("listitem").map((li) => li.textContent), ["Анна", "Яна"]);
});
await test("исходный массив не изменился", () => {
  render(<Team members={people} />);
  assertEqual(people.map((p) => p.id), [1, 2, 3]);
});
await test("никого нет", () => {
  render(<Team members={[people[1]]} />);
  assert(screen.getByText("Никого нет"));
  assertEqual(screen.queryByRole("list"), null);
});
await test("у элементов есть key", () => {
  render(<Team members={people} />);
  assertEqual(consoleErrors(), []);
});

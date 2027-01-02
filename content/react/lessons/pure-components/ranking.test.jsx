const make = () => [{ id: 1, name: "Борис", score: 70 }, { id: 2, name: "Анна", score: 90 }];
const rows = () => screen.getAllByRole("listitem").map((li) => li.textContent);
await test("порядок и номера", () => {
  render(<Ranking players={make()} />);
  assertEqual(rows(), ["1. Анна — 90", "2. Борис — 70"]);
});
await test("повторный вызов не меняет номера", () => {
  const { rerender } = render(<Ranking players={make()} />);
  rerender(<Ranking players={make()} />);
  assertEqual(rows(), ["1. Анна — 90", "2. Борис — 70"]);
});
await test("массив родителя цел", () => {
  const players = make();
  render(<Ranking players={players} />);
  assertEqual(players.map((p) => p.name), ["Борис", "Анна"]);
});

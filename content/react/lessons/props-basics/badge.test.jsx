await test("показывает переданные данные", () => {
  render(<CourseCard title="Git" lessons={12} />);
  assert(screen.getByRole("heading", { name: "Git", level: 3 }));
  assert(screen.getByText("Уроков: 12"));
});
await test("две карточки независимы", () => {
  render(<><CourseCard title="Go" lessons={1} /><CourseCard title="SQL" lessons={2} /></>);
  assertEqual(screen.getAllByRole("heading").map((h) => h.textContent), ["Go", "SQL"]);
  assert(screen.getByText("Уроков: 2"));
});

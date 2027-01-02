await test("имя и опыт", () => {
  render(<BusinessCard />);
  assertEqual(screen.getByRole("heading", { level: 1 }).textContent, "Ольга Ким");
  assert(screen.getByText("Опыт: 7 лет"));
});
await test("ссылка на почту", () => {
  render(<BusinessCard />);
  const link = screen.getByRole("link", { name: "olga@example.com" });
  assertEqual(link.getAttribute("href"), "mailto:olga@example.com");
});
await test("порядок элементов", () => {
  const { container } = render(<BusinessCard />);
  assertEqual([...container.querySelector("section").children].map((el) => el.tagName.toLowerCase()), ["h1", "p", "a"]);
});
await test("данные берутся из объекта", () => {
  Object.assign(person, { firstName: "Иван", since: 2010, email: "i@example.com" });
  render(<BusinessCard />);
  assertEqual(screen.getByRole("heading").textContent, "Иван Ким");
  assert(screen.getByText("Опыт: 16 лет"));
  assert(screen.getByRole("link", { name: "i@example.com" }));
});

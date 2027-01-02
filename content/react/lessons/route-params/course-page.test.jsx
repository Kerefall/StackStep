import { MemoryRouter as TestRouter } from "react-router";
const open = (path) => render(<TestRouter initialEntries={[path]}><CourseSite /></TestRouter>);
await test("из списка на курс и обратно", async () => {
  open("/");
  await click(screen.getByRole("link", { name: "SQL" }));
  assert(screen.getByRole("heading", { name: "SQL" }));
  await click(screen.getByRole("link", { name: "Все курсы" }));
  assertEqual(screen.getAllByRole("listitem").length, 2);
});
await test("прямой адрес", () => {
  open("/courses/1");
  assert(screen.getByRole("heading", { name: "React" }));
});
await test("курса нет", () => {
  open("/courses/99");
  assert(screen.getByText("Курс не найден"));
  assertEqual(screen.queryByRole("heading"), null);
  assert(screen.getByRole("link", { name: "Все курсы" }));
});

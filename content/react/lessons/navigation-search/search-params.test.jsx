import { MemoryRouter as TestRouter, useLocation } from "react-router";
function Where() { return <output>{useLocation().search}</output>; }
const open = (path) => render(<TestRouter initialEntries={[path]}><Books /><Where /></TestRouter>);
const query = () => new URLSearchParams(document.querySelector("output").textContent);
const titles = () => screen.getAllByRole("listitem").map((li) => li.textContent);
await test("фильтр берётся из адреса", () => {
  open("/?genre=poetry");
  assertEqual(titles(), ["Сестра моя — жизнь"]);
});
await test("кнопки меняют адрес и список", async () => {
  open("/");
  assertEqual(titles().length, 3);
  await click(screen.getByRole("button", { name: "Фантастика" }));
  assertEqual(titles(), ["Солярис", "Пикник на обочине"]);
  assertEqual(query().get("genre"), "sf");
});
await test("Все удаляет genre, lang остаётся", async () => {
  open("/?lang=ru&genre=sf");
  await click(screen.getByRole("button", { name: "Поэзия" }));
  assertEqual([query().get("lang"), query().get("genre")], ["ru", "poetry"]);
  await click(screen.getByRole("button", { name: "Все" }));
  assertEqual([query().get("lang"), query().has("genre")], ["ru", false]);
  assertEqual(titles().length, 3);
});

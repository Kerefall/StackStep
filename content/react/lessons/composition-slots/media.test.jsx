await test("все три слота по порядку", () => {
  const { container } = render(<ListRow before="1" after={<b>3</b>}><i>2</i></ListRow>);
  const row = container.querySelector(".row");
  assertEqual([...row.children].map((el) => [el.className, el.innerHTML]), [
    ["row-before", "1"], ["row-body", "<i>2</i>"], ["row-after", "<b>3</b>"],
  ]);
});
await test("пустых обёрток нет", () => {
  const { container } = render(<ListRow>Текст</ListRow>);
  assertEqual([...container.querySelector(".row").children].map((el) => el.className), ["row-body"]);
});
await test("ContactRow собран из ListRow", () => {
  const { container } = render(<ContactRow name="Борис" />);
  assertEqual(container.querySelector(".row-before").textContent, "Б");
  assertEqual(container.querySelector(".row-body").textContent, "Борис");
  assert(within(container.querySelector(".row-after")).getByRole("button", { name: "Позвонить" }));
});

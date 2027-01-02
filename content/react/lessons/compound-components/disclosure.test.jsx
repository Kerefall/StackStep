const expanded = (name) => screen.getByRole("button", { name }).getAttribute("aria-expanded");
await test("начальное состояние", () => {
  render(<Faq />);
  assertEqual(expanded("Это бесплатно?"), "false");
  assertEqual(expanded("Нужен ли опыт?"), "true");
  assertEqual(screen.queryByText("Да, полностью"), null);
  assert(screen.getByText("Хватит основ JavaScript"));
});
await test("блоки независимы", async () => {
  render(<Faq />);
  await click(screen.getByRole("button", { name: "Это бесплатно?" }));
  assert(screen.getByText("Да, полностью"));
  assertEqual(expanded("Это бесплатно?"), "true");
  await click(screen.getByRole("button", { name: "Нужен ли опыт?" }));
  assertEqual(screen.queryByText("Хватит основ JavaScript"), null);
  assert(screen.getByText("Да, полностью"));
});
await test("части работают в любой вложенности", async () => {
  render(
    <Disclosure>
      <section><p><DisclosureButton>Ещё</DisclosureButton></p></section>
      <footer><DisclosurePanel>Секрет</DisclosurePanel></footer>
    </Disclosure>
  );
  await click(screen.getByRole("button", { name: "Ещё" }));
  assert(screen.getByText("Секрет"));
});

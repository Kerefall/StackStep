await test("панель остаётся на странице", async () => {
  const { container } = render(<Reveal title="Ещё"><b>Текст</b></Reveal>);
  const panel = container.querySelector(".panel");
  assert(panel, "панель должна быть и в закрытом виде");
  assertEqual([panel.getAttribute("data-open"), panel.hasAttribute("inert")], ["false", true]);
  await click(screen.getByRole("button", { name: "Ещё" }));
  assert(container.querySelector(".panel") === panel, "узел должен остаться тем же");
  assertEqual([panel.getAttribute("data-open"), panel.hasAttribute("inert")], ["true", false]);
  await click(screen.getByRole("button", { name: "Ещё" }));
  assertEqual([panel.getAttribute("data-open"), panel.hasAttribute("inert")], ["false", true]);
});
await test("aria-expanded", async () => {
  render(<Reveal title="Ещё">х</Reveal>);
  const button = screen.getByRole("button");
  assertEqual(button.getAttribute("aria-expanded"), "false");
  await click(button);
  assertEqual(button.getAttribute("aria-expanded"), "true");
});

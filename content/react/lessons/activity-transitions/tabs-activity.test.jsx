const shown = (el) => { for (let n = el; n && n.style; n = n.parentElement) if (n.style.display === "none") return false; return true; };
const note = () => document.querySelector("input");
await test("текст сохраняется", async () => {
  render(<Tabs />);
  await type(note(), "купить чай");
  await click(screen.getByRole("button", { name: "Помощь" }));
  await click(screen.getByRole("button", { name: "Заметка" }));
  assertEqual(note()?.value, "купить чай");
  await waitFor(() => assert(shown(note())));
});
await test("видна только активная вкладка", async () => {
  render(<Tabs />);
  assert(shown(note()));
  await click(screen.getByRole("button", { name: "Помощь" }));
  await waitFor(() => {
    const help = [...document.querySelectorAll("section")].find((s) => s.textContent === "Спросите в чате");
    assert(help && shown(help), "помощь должна быть видна");
    assert(note() && !shown(note()), "заметка должна быть скрыта");
  });
});

const makeSave = () => { let id = 0; return mockFn(async (name, text) => { await sleep(10); return { id: ++id, name, text }; }); };
const fill = async (name, text) => {
  await type(screen.getByLabelText("Имя"), name);
  await type(screen.getByLabelText("Сообщение"), text);
  await click(screen.getByRole("button", { name: "Оставить" }));
};
await test("запись появляется, поля очищаются", async () => {
  const save = makeSave();
  render(<GuestBook save={save} />);
  await fill("Анна", "Привет");
  assert(await screen.findByText("Анна: Привет"));
  assertEqual(save.calls, [["Анна", "Привет"]]);
  await waitFor(() => assertEqual(screen.getByLabelText("Имя").value, ""));
  assertEqual(screen.getByLabelText("Сообщение").value, "");
});
await test("новые записи сверху", async () => {
  render(<GuestBook save={makeSave()} />);
  await fill("Анна", "Раз");
  await screen.findByText("Анна: Раз");
  await waitFor(() => assertEqual(screen.getByLabelText("Имя").value, ""));
  await fill("Борис", "Два");
  await screen.findByText("Борис: Два");
  assertEqual(screen.getAllByRole("listitem").map((li) => li.textContent), ["Борис: Два", "Анна: Раз"]);
});

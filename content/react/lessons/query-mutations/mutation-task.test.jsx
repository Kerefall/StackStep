import { QueryClient as Client, QueryClientProvider as Provider } from "@tanstack/react-query";
const show = (ui) => {
  const client = new Client({ defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: Infinity } } });
  return render(ui, { wrapper: ({ children }) => <Provider client={client}>{children}</Provider> });
};
const send = async (text) => { await type(screen.getByLabelText("Заметка"), text); await click(screen.getByRole("button", { name: "Добавить" })); };
await test("после добавления список перечитан", async () => {
  const db = ["раз"];
  const load = mockFn(async () => [...db]);
  const add = mockFn(async (text) => { await sleep(30); db.push(text); });
  show(<Notes loadNotes={load} addNote={add} />);
  await screen.findByText("раз");
  await send("два");
  await waitFor(() => assertEqual(screen.getByRole("button").disabled, true));
  assert(await screen.findByText("два"));
  assertEqual(add.calls[0][0], "два");
  assertEqual(load.calls.length, 2);
  await waitFor(() => assertEqual(screen.getByRole("button").disabled, false));
});
await test("ошибка сохранения", async () => {
  show(<Notes loadNotes={async () => ["раз"]} addNote={async () => { throw new Error("500"); }} />);
  await screen.findByText("раз");
  await send("два");
  assertEqual((await screen.findByRole("alert")).textContent, "Не сохранено");
  assertEqual(screen.getAllByRole("listitem").length, 1);
});

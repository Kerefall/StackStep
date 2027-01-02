import { QueryClient as Client, QueryClientProvider as Provider } from "@tanstack/react-query";
const makeWrapper = () => {
  const client = new Client({ defaultOptions: { queries: { retry: false, staleTime: 60000, gcTime: Infinity } } });
  return ({ children }) => <Provider client={client}>{children}</Provider>;
};
const data = { ru: ["Тула", "Омск"], by: ["Минск"] };
await test("загрузка и список", async () => {
  render(<Cities country="ru" loadCities={async (c) => { await sleep(10); return data[c]; }} />, { wrapper: makeWrapper() });
  assert(screen.getByText("Загрузка…"));
  await screen.findByText("Тула");
  assertEqual(screen.getAllByRole("listitem").length, 2);
});
await test("смена страны и возврат из кеша", async () => {
  const load = mockFn(async (c) => data[c]);
  const { rerender } = render(<Cities country="ru" loadCities={load} />, { wrapper: makeWrapper() });
  await screen.findByText("Омск");
  rerender(<Cities country="by" loadCities={load} />);
  await screen.findByText("Минск");
  rerender(<Cities country="ru" loadCities={load} />);
  assert(screen.getByText("Омск"), "данные должны взяться из кеша сразу");
  assertEqual(load.calls.map((c) => c[0]), ["ru", "by"]);
});
await test("ошибка", async () => {
  render(<Cities country="xx" loadCities={async () => { throw new Error("404"); }} />, { wrapper: makeWrapper() });
  assertEqual((await screen.findByRole("alert")).textContent, "Ошибка загрузки");
});

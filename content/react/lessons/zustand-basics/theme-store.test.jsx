const reset = () => act(() => usePlayerStore.setState({ track: null, volume: 50 }));
await test("начальное состояние", () => {
  const { track, volume } = usePlayerStore.getState();
  assertEqual({ track, volume }, { track: null, volume: 50 });
  render(<App />);
  assert(screen.getByText("Тишина"));
});
await test("выбор дорожки", async () => {
  reset();
  render(<App />);
  await click(screen.getByRole("button", { name: "Лето" }));
  assert(screen.getByText("Играет: Лето"));
  assert(screen.getByText("Громкость: 50"));
});
await test("громкость не выходит за границы", async () => {
  reset();
  render(<App />);
  await click(screen.getByRole("button", { name: "Громче" }));
  assert(screen.getByText("Громкость: 80"));
  await click(screen.getByRole("button", { name: "Громче" }));
  assert(screen.getByText("Громкость: 100"));
  act(() => usePlayerStore.getState().changeVolume(-500));
  assert(screen.getByText("Громкость: 0"));
});

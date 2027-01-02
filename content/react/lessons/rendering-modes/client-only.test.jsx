const format = (t) => "местное " + t;
await test("после появления — местный вид", async () => {
  render(<LocalDate timestamp={5} format={format} />);
  assert(await screen.findByText("местное 5"));
});
await test("первый рендер одинаков на сервере и в браузере", () => {
  const seen = [];
  const original = Date.prototype.toISOString;
  Date.prototype.toISOString = function () { const v = original.call(this); seen.push(v); return v; };
  let formattedFirst = false;
  const spy = (t) => { if (seen.length === 0) formattedFirst = true; return format(t); };
  try {
    render(<LocalDate timestamp={0} format={spy} />);
  } finally {
    Date.prototype.toISOString = original;
  }
  assert(seen.includes("1970-01-01T00:00:00.000Z"), "первый рендер должен показать toISOString");
  assert(!formattedFirst, "format вызван во время первого рендера");
});
await test("новая метка времени", async () => {
  const { rerender } = render(<LocalDate timestamp={1} format={format} />);
  rerender(<LocalDate timestamp={2} format={format} />);
  assert(await screen.findByText("местное 2"));
});

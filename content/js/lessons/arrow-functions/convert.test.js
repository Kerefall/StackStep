await test('точка замерзания и кипения', () => {
  assertEqual(toFahrenheit(0), 32);
  assertEqual(toFahrenheit(100), 212);
});
await test('отрицательная температура', () => assertEqual(toFahrenheit(-40), -40));

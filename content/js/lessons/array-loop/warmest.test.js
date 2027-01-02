await test('обычная неделя', () => {
  assertEqual(warmestDay([12, 18, 15]), 2);
  assertEqual(warmestDay([1, 2, 3, 4]), 4);
});
await test('при равенстве берётся первый день', () => {
  assertEqual(warmestDay([20, 25, 25, 19]), 2);
  assertEqual(warmestDay([7, 7]), 1);
});
await test('только отрицательные температуры', () => {
  assertEqual(warmestDay([-5, -2, -9]), 2);
});
await test('один день и пустой массив', () => {
  assertEqual(warmestDay([3]), 1);
  assertEqual(warmestDay([]), 0);
});

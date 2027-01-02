await test('обычные и високосные годы', () => {
  assertEqual(isLeapYear(2024), true, '2024');
  assertEqual(isLeapYear(2023), false, '2023');
  assertEqual(isLeapYear(2026), false, '2026');
});
await test('столетия', () => {
  assertEqual(isLeapYear(1900), false, '1900');
  assertEqual(isLeapYear(2100), false, '2100');
});
await test('годы, кратные 400', () => {
  assertEqual(isLeapYear(2000), true, '2000');
  assertEqual(isLeapYear(1600), true, '1600');
});

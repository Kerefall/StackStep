await test('обычная дата', () => assertEqual(toRussianDate('2026-05-09'), '09.05.2026'));
await test('другая дата', () => assertEqual(toRussianDate('1999-12-31'), '31.12.1999'));

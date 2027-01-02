await test('сумма добавлена', () => assertEqual(addTotal('{"prices":[100,50]}'), '{"prices":[100,50],"total":150}'));
await test('другие поля сохранены', () => assertEqual(addTotal('{"id":3,"prices":[]}'), '{"id":3,"prices":[],"total":0}'));

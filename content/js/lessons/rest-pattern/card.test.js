await test('несколько контактов', () => {
  assertEqual(formatCard({ name: 'Лиза', position: 'дизайнер', contacts: ['liza@site.org', '+7 900'] }), 'Лиза, дизайнер: liza@site.org (+1)');
  assertEqual(formatCard({ name: 'Ян', position: 'повар', contacts: ['a', 'b', 'c'] }), 'Ян, повар: a (+2)');
});
await test('один контакт', () => {
  assertEqual(formatCard({ name: 'Оля', position: 'юрист', contacts: ['olya'] }), 'Оля, юрист: olya');
});
await test('значения по умолчанию', () => {
  assertEqual(formatCard({ name: 'Марк' }), 'Марк, стажёр: нет контактов');
});
await test('пустой список контактов', () => {
  assertEqual(formatCard({ name: 'Ника', contacts: [] }), 'Ника, стажёр: нет контактов');
});
await test('аргумент не изменился', () => {
  const p = { name: 'Оля', contacts: ['a', 'b'] };
  formatCard(p);
  assertEqual(p, { name: 'Оля', contacts: ['a', 'b'] });
});

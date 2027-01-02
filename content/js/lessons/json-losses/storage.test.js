const __s = () => ({ theme: 'dark', size: 14, hidden: new Set(['news', 'ads']), updatedAt: new Date('2026-01-10T12:30:00Z') });
await test('saveSettings возвращает строку JSON', () => {
  const text = saveSettings(__s());
  assertEqual(typeof text, 'string');
  JSON.parse(text);
});
await test('обычные поля сохраняются', () => {
  const r = loadSettings(saveSettings(__s()));
  assertEqual([r.theme, r.size], ['dark', 14]);
});
await test('hidden восстанавливается как Set', () => {
  const r = loadSettings(saveSettings(__s()));
  assert(r.hidden instanceof Set, 'hidden должен быть Set');
  assertEqual([...r.hidden], ['news', 'ads']);
});
await test('updatedAt восстанавливается как Date', () => {
  const r = loadSettings(saveSettings(__s()));
  assert(r.updatedAt instanceof Date, 'updatedAt должен быть Date');
  assertEqual(r.updatedAt.getTime(), Date.parse('2026-01-10T12:30:00Z'));
});
await test('пустой Set', () => {
  const r = loadSettings(saveSettings({ hidden: new Set(), updatedAt: new Date(0) }));
  assertEqual(r.hidden.size, 0);
});
await test('исходный объект не изменился', () => {
  const s = __s();
  saveSettings(s);
  assert(s.hidden instanceof Set, 'hidden в исходном объекте испорчен');
});

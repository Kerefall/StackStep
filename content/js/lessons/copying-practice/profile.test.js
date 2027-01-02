const __profile = () => ({ name: 'Дана', work: { city: 'Уфа', skills: ['html'] }, links: ['a'] });
await test('навык добавлен в конец', () => {
  assertEqual(addSkill(__profile(), 'css'), { name: 'Дана', work: { city: 'Уфа', skills: ['html', 'css'] }, links: ['a'] });
});
await test('исходный профиль не изменился', () => {
  const p = __profile();
  const res = addSkill(p, 'css');
  assertEqual(p, __profile());
  assert(res !== p && res.work !== p.work && res.work.skills !== p.work.skills, 'объекты на пути изменения должны быть новыми');
});
await test('повторный навык', () => {
  const p = __profile();
  assert(addSkill(p, 'html') === p, 'ожидался тот же объект');
  assertEqual(p, __profile());
});
await test('пустой список навыков', () => {
  assertEqual(addSkill({ name: 'X', work: { city: 'Y', skills: [] } }, 'js').work.skills, ['js']);
});

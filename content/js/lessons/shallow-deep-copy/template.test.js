const __tpl = () => ({ owner: { name: '' }, answers: [] });
await test('имя записано', () => assertEqual(newForm(__tpl(), 'Ия'), { owner: { name: 'Ия' }, answers: [] }));
await test('шаблон не изменился', () => {
  const t = __tpl();
  const f = newForm(t, 'Ия');
  f.answers.push(1);
  assertEqual(t, __tpl());
});

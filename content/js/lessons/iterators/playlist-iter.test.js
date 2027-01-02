await test('перебор через spread', () => assertEqual([...new Playlist(['Ветер', 'Мост'])], ['Ветер', 'Мост']));
await test('перебор можно повторить', () => {
  const p = new Playlist([1, 2]);
  assertEqual([[...p], [...p]], [[1, 2], [1, 2]]);
});
await test('пустой плейлист', () => assertEqual([...new Playlist([])], []));

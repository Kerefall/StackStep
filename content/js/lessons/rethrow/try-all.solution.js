function firstWorking(sources) {
  for (const source of sources) {
    try {
      return source();
    } catch {
      // пробуем следующий источник
    }
  }
  throw new Error('Нет рабочих источников');
}

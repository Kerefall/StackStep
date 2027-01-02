function makeButtons(count) {
  const buttons = [];
  for (let i = 1; i <= count; i++) {
    buttons.push(() => `Кнопка ${i}`);
  }
  return buttons;
}

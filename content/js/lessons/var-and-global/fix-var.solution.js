function createLabels() {
  let first, second, third;
  for (let i = 1; i <= 3; i++) {
    const label = () => `Шаг ${i}`;
    if (i === 1) first = label;
    else if (i === 2) second = label;
    else third = label;
  }
  return (n) => (n === 1 ? first() : n === 2 ? second() : third());
}

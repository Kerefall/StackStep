function sumReadings(line) {
  const parts = line.split(',');
  let sum = 0;
  for (const part of parts) {
    const text = part.trim();
    if (text === '') continue;
    sum += Number(text);
  }
  return sum;
}

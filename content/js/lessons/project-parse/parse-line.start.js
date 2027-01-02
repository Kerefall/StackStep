function parseLine(line) {
  const [date, category, sum] = line.split(';');
  return { date, category, kop: sum * 100 };
}

function parseLine(line) {
  const parts = line.split(';').map((part) => part.trim());
  if (parts.length !== 3) throw new Error('Неверная строка');
  const [date, category, sum] = parts;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error('Неверная дата');
  const kop = Math.round(Number(sum) * 100);
  if (!Number.isFinite(kop) || kop <= 0) throw new Error('Неверная сумма');
  return { date, category: category.toLowerCase(), kop };
}

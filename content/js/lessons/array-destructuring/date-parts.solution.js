function toRussianDate(iso) {
  const [year, month, day] = iso.split('-');
  return `${day}.${month}.${year}`;
}

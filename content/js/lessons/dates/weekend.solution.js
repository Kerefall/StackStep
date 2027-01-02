function isWeekend(iso) {
  const day = new Date(iso).getUTCDay();
  return day === 0 || day === 6;
}

function warmestDay(temps) {
  if (temps.length === 0) return 0;
  let best = 0;
  for (let i = 1; i < temps.length; i++) {
    if (temps[i] > temps[best]) best = i;
  }
  return best + 1;
}

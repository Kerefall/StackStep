function formatDuration(minutes, separator = ':') {
  const hours = Math.floor(minutes / 60);
  const rest = String(minutes % 60).padStart(2, '0');
  return `${hours}${separator}${rest}`;
}

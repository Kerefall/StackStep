function isValidDate(text) {
  return !Number.isNaN(new Date(text).getTime());
}

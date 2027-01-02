function buildUrl(path, filters) {
  return `${path}?${new URLSearchParams(filters)}`;
}

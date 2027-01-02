function buildUrl(path, filters) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === null || value === '') continue;
    params.set(key, value);
  }
  const query = params.toString();
  return query === '' ? path : `${path}?${query}`;
}

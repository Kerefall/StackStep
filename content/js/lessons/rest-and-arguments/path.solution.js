function buildPath(...parts) {
  let path = '';
  for (const part of parts) {
    if (part === '') continue;
    path += `/${part}`;
  }
  return path === '' ? '/' : path;
}

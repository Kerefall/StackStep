async function readSettings(load) {
  try {
    return load();
  } catch {
    return { theme: 'light' };
  }
}

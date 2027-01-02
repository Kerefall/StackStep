function loadOr(load, fallback, log) {
  return load().catch((error) => {
    log(error.message);
    return fallback;
  });
}

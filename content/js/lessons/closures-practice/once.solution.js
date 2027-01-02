function once(action) {
  let called = false;
  let result;
  return () => {
    if (!called) {
      called = true;
      result = action();
    }
    return result;
  };
}

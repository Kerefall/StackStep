function createTracker() {
  return {
    steps: 0,
    walk(n) {
      steps += n;
    },
  };
}

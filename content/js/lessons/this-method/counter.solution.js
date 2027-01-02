function createTracker() {
  return {
    steps: 0,
    walk(n) {
      this.steps += n;
      return this;
    },
    reset() {
      this.steps = 0;
      return this;
    },
  };
}

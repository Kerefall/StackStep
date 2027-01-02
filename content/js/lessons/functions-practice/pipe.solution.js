function pipe(...steps) {
  return (value) => {
    let result = value;
    for (const step of steps) {
      result = step(result);
    }
    return result;
  };
}

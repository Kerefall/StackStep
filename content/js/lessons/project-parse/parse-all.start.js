function parseStatement(text, parseLine) {
  const expenses = text.split('\n').map(parseLine);
  return { expenses, errors: [] };
}

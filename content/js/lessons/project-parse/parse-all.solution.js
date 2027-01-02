function parseStatement(text, parseLine) {
  const expenses = [];
  const errors = [];
  text.split('\n').forEach((line, i) => {
    if (line.trim() === '') return;
    try {
      expenses.push(parseLine(line));
    } catch (error) {
      errors.push({ line: i + 1, message: error.message });
    }
  });
  return { expenses, errors };
}

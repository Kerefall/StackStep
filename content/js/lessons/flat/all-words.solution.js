function allWords(lines) {
  return lines.flatMap((line) => (line === '' ? [] : line.split(' ')));
}

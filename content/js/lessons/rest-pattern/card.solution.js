function formatCard({ name, position = 'стажёр', contacts = [] }) {
  const [main = 'нет контактов', ...others] = contacts;
  const more = others.length > 0 ? ` (+${others.length})` : '';
  return `${name}, ${position}: ${main}${more}`;
}

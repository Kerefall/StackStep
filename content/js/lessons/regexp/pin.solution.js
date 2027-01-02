const isPin = (text) => /^\d{4}$/.test(text);
const findNumbers = (text) => (text.match(/\d+/g) ?? []).map(Number);

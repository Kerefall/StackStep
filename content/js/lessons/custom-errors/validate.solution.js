class ValidationError extends Error {
  constructor(field, message) {
    super(message);
    this.name = 'ValidationError';
    this.field = field;
  }
}

function validateUser({ login, email }) {
  if (login.length < 3) throw new ValidationError('login', 'Слишком короткий логин');
  if (!email.includes('@')) throw new ValidationError('email', 'Неверный адрес');
  return true;
}

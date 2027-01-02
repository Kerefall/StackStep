async function sendAll(messages, send) {
  const sent = [];
  messages.forEach(async message => {
    await send(message);
    sent.push(message);
  });
  return sent;
}

async function sendAll(messages, send) {
  const sent = [];
  for (const message of messages) {
    await send(message);
    sent.push(message);
  }
  return sent;
}

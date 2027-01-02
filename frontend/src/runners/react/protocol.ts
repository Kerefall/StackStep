// Сообщения между страницей и /react-sandbox.html.
export type ToSandbox = { type: 'render'; js: string } | { type: 'ping' }
export type FromSandbox =
  | { type: 'ready' } | { type: 'pong' }
  | { type: 'size'; height: number }
  | { type: 'log'; fd: 1 | 2; text: string }
  | { type: 'error'; text: string }

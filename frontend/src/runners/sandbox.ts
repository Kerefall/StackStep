/** Закрывает сеть и хранилища для кода ученика. Вызывать после того, как воркер загрузил своё. */
export function lockDown(scope: object): void {
  const names = [
    'fetch', 'XMLHttpRequest', 'WebSocket', 'WebSocketStream', 'EventSource', 'WebTransport', 'RTCPeerConnection',
    'importScripts', 'Worker', 'SharedWorker', 'BroadcastChannel', 'indexedDB', 'caches', 'cookieStore',
    'FontFace', 'postMessage', 'close', 'Notification',
  ]
  for (const name of names) {
    let o: object | null = scope
    let found = false
    while (o && o !== Object.prototype) {
      if (Object.hasOwn(o, name)) { found = true; Reflect.deleteProperty(o, name) }
      o = Object.getPrototypeOf(o) as object | null
    }
    if (!found) continue
    Object.defineProperty(scope, name, {
      configurable: true, writable: true, enumerable: false,
      value: function () { throw new Error(`${name} в задачах недоступен: код выполняется без сети`) },
    })
  }
}

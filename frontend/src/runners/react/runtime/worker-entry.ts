// Сборка для воркера проверки: public/runtimes/react/<hash>/worker.js. Подключается через importScripts.
import { listen, navigatorProto, post } from './native.ts'
import { start } from './harness.ts'
import { lockDown } from '../../sandbox.ts'
import { setFetch } from './env.ts'

const { unhandled } = start(post)
listen('error', e => { e.preventDefault(); unhandled(e.error ?? new Error(e.message)) })
listen('unhandledrejection', e => { e.preventDefault(); unhandled(e.reason) })
lockDown(globalThis)
// Файловое хранилище origin, блокировки и service worker коду ученика не нужны.
for (const name of ['storage', 'storageBuckets', 'locks', 'serviceWorker']) if (navigatorProto) Reflect.deleteProperty(navigatorProto, name)
setFetch(undefined)
Reflect.deleteProperty(globalThis, 'name')

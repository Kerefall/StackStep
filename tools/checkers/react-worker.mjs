// Один запуск модуля ученика. Отдельный поток: зависший код можно остановить.
import { Script } from 'node:vm'
import { parentPort, workerData } from 'node:worker_threads'

const { start } = await import('../../frontend/src/runners/react/runtime/harness.ts')
const { unhandled } = start(m => parentPort.postMessage(m))
process.on('unhandledRejection', unhandled)
process.on('uncaughtException', unhandled)
new Script(workerData, { filename: 'stackstep-main.js' }).runInThisContext()

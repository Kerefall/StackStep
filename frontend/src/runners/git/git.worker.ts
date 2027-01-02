import { check, Shell } from './engine'
import type { WorkerReply, WorkerRequest } from './host'

let shell: Shell | null = null
const send = (message: WorkerReply) => { postMessage(message) }

onmessage = ({ data }: MessageEvent<WorkerRequest>) => {
  send({ type: 'start' })
  try {
    switch (data.type) {
      case 'check': send({ type: 'done', value: check(data.setup, data.code, data.verify) }); break
      case 'open': shell = new Shell(data.setup, data.log); send({ type: 'done', value: shell.open() }); break
      case 'exec': send({ type: 'done', value: shell!.exec(data.input) }); break
      case 'complete': send({ type: 'done', value: shell!.complete(data.line) }); break
    }
  } catch (e) {
    send({ type: 'error', message: e instanceof Error ? e.message : String(e) })
  }
}

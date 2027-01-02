// Файловая система в памяти с интерфейсом node:fs, который ждёт wasm_exec.js.
type Callback = (err: Error | null, ...rest: unknown[]) => void

interface FileNode { kind: 'file'; data: Uint8Array; size: number; ino: number; mtime: number; shared: boolean }
interface DirNode { kind: 'dir'; children: Map<string, Node>; ino: number; mtime: number }
type Node = FileNode | DirNode
interface Handle { node: Node; pos: number; flags: number }

const O = { O_RDONLY: 0, O_WRONLY: 1, O_RDWR: 2, O_CREAT: 64, O_EXCL: 128, O_TRUNC: 512, O_APPEND: 1024, O_DIRECTORY: 65536 }

const MESSAGES: Record<string, string> = {
  ENOENT: 'no such file or directory', EEXIST: 'file exists', ENOTDIR: 'not a directory', EISDIR: 'is a directory',
  EBADF: 'bad file descriptor', ENOTEMPTY: 'directory not empty', EINVAL: 'invalid argument', ENOSYS: 'not implemented',
  EPERM: 'operation not permitted',
}
const errno = (code: string): Error => Object.assign(new Error(MESSAGES[code] ?? code), { code })

export interface MemFSOptions {
  files?: Record<string, Uint8Array>
  stdin?: Uint8Array
  cwd?: string
  onOutput?: (fd: 1 | 2, bytes: Uint8Array) => void
}

export function createMemFS({ files = {}, stdin = new Uint8Array(), cwd = '/', onOutput }: MemFSOptions) {
  let nextIno = 1
  const dir = (): DirNode => ({ kind: 'dir', children: new Map(), ino: nextIno++, mtime: Date.now() })
  const file = (data: Uint8Array = new Uint8Array(), shared = false): FileNode =>
    ({ kind: 'file', data, size: data.length, ino: nextIno++, mtime: Date.now(), shared })
  const root = dir()
  const handles = new Map<number, Handle>()
  let nextFd = 3
  let stdinPos = 0

  const split = (path: string): string[] => {
    const out: string[] = []
    for (const p of (path.startsWith('/') ? path : `${cwd}/${path}`).split('/')) {
      if (p === '..') out.pop()
      else if (p && p !== '.') out.push(p)
    }
    return out
  }
  const walk = (parts: string[]): Node => {
    let node: Node = root
    for (const p of parts) {
      if (node.kind !== 'dir') throw errno('ENOTDIR')
      const next = node.children.get(p)
      if (!next) throw errno('ENOENT')
      node = next
    }
    return node
  }
  const lookup = (path: string) => walk(split(path))
  const parent = (path: string): [DirNode, string] => {
    const parts = split(path)
    const name = parts.pop()
    if (name === undefined) throw errno('EPERM')
    const d = walk(parts)
    if (d.kind !== 'dir') throw errno('ENOTDIR')
    return [d, name]
  }
  const mkdirAll = (path: string): DirNode => {
    let node = root
    for (const p of split(path)) {
      let next = node.children.get(p)
      if (!next) { next = dir(); node.children.set(p, next) }
      if (next.kind !== 'dir') throw errno('ENOTDIR')
      node = next
    }
    return node
  }
  const resize = (f: FileNode, size: number, exact = false) => {
    if (f.shared || size > f.data.length) {
      const grown = new Uint8Array(exact ? size : Math.max(size, f.data.length * 2, 4096))
      grown.set(f.data.subarray(0, Math.min(f.size, size)))
      f.data = grown
      f.shared = false
    }
    if (size > f.size) f.data.fill(0, f.size, size)
    f.size = size
  }
  const handle = (fd: number): Handle => {
    const h = handles.get(fd)
    if (!h) throw errno('EBADF')
    return h
  }
  const fileOf = (h: Handle): FileNode => {
    if (h.node.kind !== 'file') throw errno('EISDIR')
    return h.node
  }
  const stat = (n: Node | null) => {
    const isDir = n?.kind === 'dir'
    const size = n?.kind === 'file' ? n.size : 0
    const t = n?.mtime ?? 0
    return {
      dev: 1, ino: n?.ino ?? 0, mode: n ? (isDir ? 0o40755 : 0o100644) : 0o20620, nlink: 1, uid: 0, gid: 0, rdev: 0,
      size, blksize: 4096, blocks: Math.ceil(size / 512), atimeMs: t, mtimeMs: t, ctimeMs: t,
      isDirectory: () => isDir, isFile: () => n?.kind === 'file',
    }
  }
  const writeBytes = (fd: number, buf: Uint8Array, position: number | null): number => {
    if (fd === 1 || fd === 2) { onOutput?.(fd, buf); return buf.length }
    const h = handle(fd)
    const f = fileOf(h)
    const at = position ?? (h.flags & O.O_APPEND ? f.size : h.pos)
    if (f.shared || at + buf.length > f.size) resize(f, Math.max(f.size, at + buf.length))
    f.data.set(buf, at)
    f.mtime = Date.now()
    if (position === null) h.pos = at + buf.length
    return buf.length
  }

  for (const [path, data] of Object.entries(files)) {
    const i = path.lastIndexOf('/')
    mkdirAll(path.slice(0, i) || '/').children.set(path.slice(i + 1), file(data, true))
  }
  mkdirAll(cwd)
  mkdirAll('/tmp')

  /** Go ждёт ответ через callback. Синхронный вызов ей подходит. */
  const reply = (cb: Callback, fn: () => unknown) => {
    let result: unknown
    try { result = fn() } catch (e) { cb(e as Error); return }
    cb(null, result)
  }

  const fs = {
    constants: O,
    writeSync: (fd: number, buf: Uint8Array) => writeBytes(fd, buf, null),
    write(fd: number, buf: Uint8Array, offset: number, length: number, position: number | null, cb: Callback) {
      reply(cb, () => writeBytes(fd, buf.subarray(offset, offset + length), position))
    },
    read(fd: number, buf: Uint8Array, offset: number, length: number, position: number | null, cb: Callback) {
      reply(cb, () => {
        if (fd === 0) {
          const chunk = stdin.subarray(stdinPos, stdinPos + length)
          buf.set(chunk, offset)
          stdinPos += chunk.length
          return chunk.length
        }
        const h = handle(fd)
        const f = fileOf(h)
        const at = position ?? h.pos
        const chunk = f.data.subarray(at, Math.max(at, Math.min(f.size, at + length)))
        buf.set(chunk, offset)
        if (position === null) h.pos = at + chunk.length
        return chunk.length
      })
    },
    open(path: string, flags: number, _mode: number, cb: Callback) {
      reply(cb, () => {
        let node: Node
        try {
          node = lookup(path)
          if (flags & O.O_CREAT && flags & O.O_EXCL) throw errno('EEXIST')
        } catch (e) {
          if ((e as { code?: string }).code !== 'ENOENT' || !(flags & O.O_CREAT)) throw e
          const [d, name] = parent(path)
          node = file()
          d.children.set(name, node)
        }
        if (node.kind === 'dir' && flags & 3) throw errno('EISDIR')
        if (node.kind === 'file' && flags & O.O_DIRECTORY) throw errno('ENOTDIR')
        if (node.kind === 'file' && flags & O.O_TRUNC) { node.data = new Uint8Array(); node.size = 0; node.shared = false }
        const fd = nextFd++
        handles.set(fd, { node, pos: 0, flags })
        return fd
      })
    },
    close(fd: number, cb: Callback) { reply(cb, () => { if (fd > 2 && !handles.delete(fd)) throw errno('EBADF') }) },
    fstat(fd: number, cb: Callback) { reply(cb, () => stat(fd <= 2 ? null : handle(fd).node)) },
    stat(path: string, cb: Callback) { reply(cb, () => stat(lookup(path))) },
    lstat(path: string, cb: Callback) { reply(cb, () => stat(lookup(path))) },
    readdir(path: string, cb: Callback) {
      reply(cb, () => {
        const n = lookup(path)
        if (n.kind !== 'dir') throw errno('ENOTDIR')
        return [...n.children.keys()]
      })
    },
    mkdir(path: string, _perm: number, cb: Callback) {
      reply(cb, () => {
        const [d, name] = parent(path)
        if (d.children.has(name)) throw errno('EEXIST')
        d.children.set(name, dir())
      })
    },
    unlink(path: string, cb: Callback) {
      reply(cb, () => {
        const [d, name] = parent(path)
        const n = d.children.get(name)
        if (!n) throw errno('ENOENT')
        if (n.kind === 'dir') throw errno('EISDIR')
        d.children.delete(name)
      })
    },
    rmdir(path: string, cb: Callback) {
      reply(cb, () => {
        const [d, name] = parent(path)
        const n = d.children.get(name)
        if (!n) throw errno('ENOENT')
        if (n.kind !== 'dir') throw errno('ENOTDIR')
        if (n.children.size) throw errno('ENOTEMPTY')
        d.children.delete(name)
      })
    },
    rename(from: string, to: string, cb: Callback) {
      reply(cb, () => {
        const node = lookup(from)
        const [d, name] = parent(from)
        const [d2, name2] = parent(to)
        d.children.delete(name)
        d2.children.set(name2, node)
      })
    },
    truncate(path: string, length: number, cb: Callback) {
      reply(cb, () => {
        const n = lookup(path)
        if (n.kind !== 'file') throw errno('EISDIR')
        resize(n, length, true)
      })
    },
    ftruncate(fd: number, length: number, cb: Callback) { reply(cb, () => { resize(fileOf(handle(fd)), length, true) }) },
    fsync(_fd: number, cb: Callback) { cb(null) },
    chmod(path: string, _mode: number, cb: Callback) { reply(cb, () => { lookup(path) }) },
    fchmod(_fd: number, _mode: number, cb: Callback) { cb(null) },
    chown(path: string, _u: number, _g: number, cb: Callback) { reply(cb, () => { lookup(path) }) },
    fchown(_fd: number, _u: number, _g: number, cb: Callback) { cb(null) },
    lchown(path: string, _u: number, _g: number, cb: Callback) { reply(cb, () => { lookup(path) }) },
    utimes(path: string, _a: number, _m: number, cb: Callback) { reply(cb, () => { lookup(path) }) },
    link(_from: string, _to: string, cb: Callback) { cb(errno('ENOSYS')) },
    symlink(_from: string, _to: string, cb: Callback) { cb(errno('ENOSYS')) },
    readlink(_path: string, cb: Callback) { cb(errno('EINVAL')) },
  }

  const readFile = (path: string): Uint8Array => {
    const n = lookup(path)
    if (n.kind !== 'file') throw errno('EISDIR')
    return n.data.subarray(0, n.size)
  }
  return { fs, readFile, cwd }
}

export type MemFS = ReturnType<typeof createMemFS>

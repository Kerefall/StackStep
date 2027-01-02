import { dirname, inside, normalizePath } from './util.ts'

export interface FileNode { data: string; exec: boolean }

/** Файловая система в памяти. Пути только абсолютные. Папки хранятся отдельно, чтобы могли быть пустыми. */
export class MemFS {
  files = new Map<string, FileNode>()
  dirs = new Set<string>(['/'])

  isFile(p: string): boolean { return this.files.has(p) }
  isDir(p: string): boolean { return this.dirs.has(p) }
  exists(p: string): boolean { return this.isFile(p) || this.isDir(p) }
  read(p: string): string | undefined { return this.files.get(p)?.data }

  mkdirp(p: string): void {
    for (let d = p; !this.dirs.has(d); d = dirname(d)) {
      if (this.files.has(d)) throw new Error(`${d}: Not a directory`)
      this.dirs.add(d)
    }
  }
  write(p: string, data: string, exec?: boolean): void {
    this.mkdirp(dirname(p))
    this.files.set(p, { data, exec: exec ?? this.files.get(p)?.exec ?? false })
  }
  remove(p: string): void {
    for (const f of [...this.files.keys()]) if (inside(f, p)) this.files.delete(f)
    for (const d of [...this.dirs]) if (d !== '/' && inside(d, p)) this.dirs.delete(d)
  }
  /** Удаляет опустевшие папки вверх до `stop`, не включая её. */
  prune(dir: string, stop: string): void {
    for (let d = dir; d !== stop && inside(d, stop) && this.isDir(d) && !this.list(d).length; d = dirname(d)) this.dirs.delete(d)
  }
  move(from: string, to: string): void {
    for (const [f, node] of [...this.files]) if (inside(f, from)) { this.files.delete(f); this.files.set(to + f.slice(from.length), node) }
    for (const d of [...this.dirs]) if (inside(d, from)) { this.dirs.delete(d); this.dirs.add(to + d.slice(from.length)) }
  }
  copy(from: string, to: string): void {
    for (const d of [...this.dirs]) if (inside(d, from)) this.mkdirp(to + d.slice(from.length))
    for (const [f, node] of [...this.files]) if (inside(f, from)) this.write(to + f.slice(from.length), node.data, node.exec)
  }
  /** Имена внутри папки по алфавиту. */
  list(dir: string): string[] {
    const prefix = dir === '/' ? '/' : `${dir}/`
    const names = new Set<string>()
    for (const p of [...this.files.keys(), ...this.dirs]) {
      if (p !== dir && p.startsWith(prefix)) names.add(p.slice(prefix.length).split('/')[0]!)
    }
    return [...names].sort()
  }
  resolve(p: string, cwd: string): string { return normalizePath(p, cwd) }
}

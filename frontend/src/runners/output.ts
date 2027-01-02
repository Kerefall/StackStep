/** Копит вывод и отдаёт его порциями, чтобы он был виден и при зависшей программе. */
export class OutputBuffer {
  private parts: Record<1 | 2, string> = { 1: '', 2: '' }
  private last = 0
  private total = 0

  constructor(private send: (fd: 1 | 2, text: string) => void, private limit: number) {}

  write(fd: 1 | 2, text: string): void {
    if (!text || this.total > this.limit) return
    this.total += text.length
    this.parts[fd] += text
    const now = Date.now()
    if (this.parts[fd].length > 16384 || now - this.last > 50 || this.total > this.limit) this.flush()
  }

  flush(): void {
    this.last = Date.now()
    for (const fd of [1, 2] as const) {
      const text = this.parts[fd]
      this.parts[fd] = ''
      if (text) this.send(fd, text)
    }
  }
}

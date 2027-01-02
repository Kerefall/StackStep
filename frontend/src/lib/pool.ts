/** Выполняет задачи по очереди, не больше limit одновременно. Задачи не должны бросать исключения. */
export async function runLimited<T>(items: readonly T[], limit: number, task: (item: T) => Promise<void>, stopped: () => boolean = () => false) {
  let next = 0
  const worker = async () => { while (next < items.length && !stopped()) await task(items[next++]!) }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
}

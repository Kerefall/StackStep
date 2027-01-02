// Аналог util.isDeepStrictEqual из Node: прототипы, Map/Set, даты, ошибки, циклы.
type Obj = Record<PropertyKey, unknown>

const tag = (v: unknown) => Object.prototype.toString.call(v)
const enumerableKeys = (o: object): PropertyKey[] => [
  ...Object.keys(o),
  ...Object.getOwnPropertySymbols(o).filter(s => Object.prototype.propertyIsEnumerable.call(o, s)),
]

export function isDeepStrictEqual(a: unknown, b: unknown): boolean {
  return eq(a, b, new Map())
}

function eq(a: unknown, b: unknown, seen: Map<object, object>): boolean {
  if (Object.is(a, b)) return true
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false
  if (Object.getPrototypeOf(a) !== Object.getPrototypeOf(b) || tag(a) !== tag(b)) return false
  if (Array.isArray(a) !== Array.isArray(b)) return false
  if (Array.isArray(a) && a.length !== (b as unknown[]).length) return false

  if (a instanceof Date) {
    if (!Object.is(a.getTime(), (b as Date).getTime())) return false
  } else if (a instanceof RegExp) {
    const r = b as RegExp
    if (a.source !== r.source || a.flags !== r.flags || a.lastIndex !== r.lastIndex) return false
  } else if (a instanceof Error) {
    const e = b as Error
    if (a.name !== e.name || a.message !== e.message) return false
    if (!eq(a.cause, e.cause, seen)) return false
    if (!eq((a as AggregateError).errors, (b as AggregateError).errors, seen)) return false
  } else if (a instanceof Number || a instanceof String || a instanceof Boolean || a instanceof BigInt || a instanceof Symbol) {
    if (!Object.is(a.valueOf(), (b as { valueOf(): unknown }).valueOf())) return false
  } else if (a instanceof ArrayBuffer) {
    if (!sameBytes(new Uint8Array(a), new Uint8Array(b as ArrayBuffer))) return false
  } else if (a instanceof Float32Array || a instanceof Float64Array) {
    const y = b as Float64Array
    return a.length === y.length && a.every((v, i) => Object.is(v, y[i]))
  } else if (ArrayBuffer.isView(a)) {
    const y = b as ArrayBufferView
    return sameBytes(new Uint8Array(a.buffer, a.byteOffset, a.byteLength), new Uint8Array(y.buffer, y.byteOffset, y.byteLength))
  } else if (a instanceof WeakMap || a instanceof WeakSet || a instanceof Promise || a instanceof WeakRef) return false

  const before = seen.get(a)
  if (before === b) return true
  seen.set(a, b)
  const result = sameContent(a, b, seen)
  if (!result) { if (before) seen.set(a, before); else seen.delete(a) }
  return result
}

function sameContent(a: object, b: object, seen: Map<object, object>): boolean {
  const ka = enumerableKeys(a)
  if (ka.length !== enumerableKeys(b).length) return false
  for (const k of ka) {
    if (!Object.prototype.propertyIsEnumerable.call(b, k)) return false
    if (!eq((a as Obj)[k], (b as Obj)[k], seen)) return false
  }
  if (a instanceof Set) {
    const other = b as Set<unknown>
    if (a.size !== other.size) return false
    const rest = [...other].filter(v => !a.has(v))
    return [...a].every(v => other.has(v) || take(rest, w => eq(v, w, seen)))
  }
  if (a instanceof Map) {
    const other = b as Map<unknown, unknown>
    if (a.size !== other.size) return false
    const rest = [...other].filter(([k]) => !a.has(k))
    return [...a].every(([k, v]) => other.has(k)
      ? eq(v, other.get(k), seen)
      : take(rest, ([k2, v2]) => eq(k, k2, seen) && eq(v, v2, seen)))
  }
  return true
}

function take<T>(list: T[], match: (v: T) => boolean): boolean {
  const i = list.findIndex(match)
  if (i < 0) return false
  list.splice(i, 1)
  return true
}

const sameBytes = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((v, i) => v === b[i])

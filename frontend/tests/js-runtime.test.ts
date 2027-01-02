import { spawnSync } from 'node:child_process'
import { isDeepStrictEqual as nodeEqual } from 'node:util'
import { describe, expect, it } from 'vitest'
import { createConsole } from '../src/runners/js/console'
import { isDeepStrictEqual } from '../src/runners/js/deep-equal'
import { mapStack } from '../src/runners/js/index'

const cases = [
  `console.log([1, 2, 3], { a: 1, b: 'x', c: [undefined, null] })`,
  `console.log('%s is %d', 'a', 4.5, { x: 1 })`,
  `console.log(new Map([['k', { v: [1, { w: { z: 1 } }] }]]), new Set([1, 'a']), -0, 10n, Symbol('s'))`,
  `console.log(Array.from({ length: 120 }, (_, i) => i * 3)); console.log(['a\\'b', "q"])`,
  `class A { constructor() { this.x = 1 } get y() { return 1 } }; console.log(new A(), A, () => 1, [function f() {}])`,
  `console.log({ long: 'x'.repeat(40), other: 'y'.repeat(40), deep: { a: { b: { c: {} } } } })`,
  `console.group('G'); console.log('a\\nb'); console.group(); console.log({ a: 1 }); console.groupEnd(); console.groupEnd(); console.log('z')`,
  `console.table([{ a: 1, b: 'два' }, { a: 3, c: true }]); console.table([1, 'x']); console.table([[1, 2], [3, 4]]); console.table({ r: { v: 1 } }); console.table([{ a: 1, b: 2 }], ['b'])`,
  `console.table(new Map([['a', 1]])); console.table(new Set(['q'])); console.table(5)`,
  `console.count(); console.count('x'); console.count(); console.dir({ a: { b: { c: { d: 1 } } } }, { depth: 0 }); console.log()`,
  `const o = { n: 1 }; o.self = o; console.log(o, [,1], new Date(0), /x/g, NaN, [1.5, -0], Object.create(null), new Error('e').message)`,
]

describe('console', () => {
  it.each(cases)('печатает как Node: %s', code => {
    let out = ''
    new Function('console', code)(createConsole((fd, t) => { if (fd === 1) out += t }))
    expect(out).toBe(spawnSync(process.execPath, ['-e', code], { encoding: 'utf8' }).stdout)
  })
})

describe('isDeepStrictEqual', () => {
  const cyc = () => { const o: Record<string, unknown> = { a: 1 }; o.o = o; return o }
  const pairs: [unknown, unknown][] = [
    [1, 1], [0, -0], [NaN, NaN], [1, '1'], [[1, [2]], [1, [2]]], [Object.assign(new Array(3), { 0: 1, 2: 3 }), [1, undefined, 3]], [{ a: 1, b: 2 }, { b: 2, a: 1 }],
    [{ a: undefined }, {}], [new Map([[{ a: 1 }, 2]]), new Map([[{ a: 1 }, 2]])], [new Set([[1], [2]]), new Set([[2], [1]])],
    [new Set([1, 2]), new Set([1, 3])], [new Date(1), new Date(1)], [new Date(1), new Date(2)], [/a/g, /a/i], [new Error('a'), new Error('a')],
    [new Error('a'), new TypeError('a')], [cyc(), cyc()], [new Uint8Array([1, 2]), new Uint8Array([1, 2])], [[1], { 0: 1 }], [null, undefined],
    [Object.create(null), {}], [new Number(1), new Number(2)], [() => 1, () => 1], [[], []], [new Map([['a', 1]]), new Map([['a', 2]])],
  ]
  it.each(pairs.map((p, i) => [i, ...p]))('совпадает с Node, пара %i', (_i, a, b) => {
    expect(isDeepStrictEqual(a, b)).toBe(nodeEqual(a, b))
  })
})

it('переводит адреса стека в строки ученика', () => {
  const text = 'Error: x\n    at f (blob:http://h/id:12:5)\n    at blob:http://h/id:30:1\n    at blob:http://h/id:3:99'
  expect(mapStack(text, 5, 10)).toEqual({ text: 'Error: x\n    at f (строка 2:5)\n    at проверка', line: 2 })
})

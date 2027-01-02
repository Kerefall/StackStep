// Модули, которые может импортировать ученик. Список имён: MODULES в ../compile.ts.
import * as resolvers from '@hookform/resolvers/zod'
import * as query from '@tanstack/react-query'
import * as React from 'react'
import * as jsx from 'react/jsx-runtime'
import * as ReactDOM from 'react-dom'
import * as client from 'react-dom/client'
import * as form from 'react-hook-form'
import * as router from 'react-router'
import * as zod from 'zod'
import * as zustand from 'zustand'
import * as middleware from 'zustand/middleware'

// У модулей CommonJS есть default, а признака __esModule нет: его ждёт код после Sucrase.
const esm = (m: object): object => Object.assign(Object.create(null) as object, m, { __esModule: true, default: 'default' in m ? m.default : m })

const modules: Record<string, object> = {
  react: esm(React), 'react/jsx-runtime': esm(jsx), 'react-dom': esm(ReactDOM), 'react-dom/client': esm(client),
  'react-router': esm(router), zustand: esm(zustand), 'zustand/middleware': esm(middleware), '@tanstack/react-query': esm(query),
  'react-hook-form': esm(form), '@hookform/resolvers/zod': esm(resolvers), zod: esm(zod),
}

export function requireModule(name: string): object {
  const m = modules[name]
  if (!m) throw new Error(`Модуль «${name}» недоступен`)
  return m
}

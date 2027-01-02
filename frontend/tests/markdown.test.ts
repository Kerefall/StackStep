import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Anchor } from '../src/ui/Markdown'

const render = (href: string) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Anchor, { href }, 'x')))

describe('ссылки в тексте урока', () => {
  it('внутренние открываются в той же вкладке', () => {
    for (const href of ['/', '/courses/go']) expect(render(href)).not.toContain('target=')
  })
  it('чужой сайт открывается как внешний', () => {
    for (const href of ['//evil.example', '/\\evil.example', 'https://evil.example']) expect(render(href)).toContain('rel="noopener noreferrer"')
  })
})

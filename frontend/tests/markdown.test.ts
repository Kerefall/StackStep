import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { Anchor, Markdown } from '../src/ui/Markdown'

const render = (href: string) => renderToStaticMarkup(createElement(MemoryRouter, null, createElement(Anchor, { href }, 'x')))

describe('ссылки в тексте урока', () => {
  it('внутренние открываются в той же вкладке', () => {
    for (const href of ['/', '/courses/go']) expect(render(href)).not.toContain('target=')
  })
  it('чужой сайт открывается как внешний', () => {
    for (const href of ['//evil.example', '/\\evil.example', 'https://evil.example']) expect(render(href)).toContain('rel="noopener noreferrer"')
  })
})

describe('ответы помощника', () => {
  it('ссылки видны как текст, картинки не грузятся', () => {
    const text = '[тут](https://evil.example) https://evil.example/a ![x](https://evil.example/i.png)'
    const html = renderToStaticMarkup(createElement(Markdown, { text, plainLinks: true }))
    expect(html).toContain('тут')
    expect(html).not.toMatch(/<a |<img|href=|src=/)
  })
})

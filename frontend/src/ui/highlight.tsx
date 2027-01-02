import { toJsxRuntime } from 'hast-util-to-jsx-runtime'
import bash from 'highlight.js/lib/languages/bash'
import csharp from 'highlight.js/lib/languages/csharp'
import css from 'highlight.js/lib/languages/css'
import diff from 'highlight.js/lib/languages/diff'
import go from 'highlight.js/lib/languages/go'
import ini from 'highlight.js/lib/languages/ini'
import javascript from 'highlight.js/lib/languages/javascript'
import json from 'highlight.js/lib/languages/json'
import python from 'highlight.js/lib/languages/python'
import sql from 'highlight.js/lib/languages/sql'
import typescript from 'highlight.js/lib/languages/typescript'
import xml from 'highlight.js/lib/languages/xml'
import yaml from 'highlight.js/lib/languages/yaml'
import { createLowlight } from 'lowlight'
import { useMemo, useState, type ReactNode } from 'react'
import { Fragment, jsx, jsxs } from 'react/jsx-runtime'

const lowlight = createLowlight({ bash, csharp, css, diff, go, ini, javascript, json, python, sql, typescript, xml, yaml })
lowlight.registerAlias({ javascript: ['react'], bash: ['git', 'console', 'shell'], ini: ['toml', 'gitconfig'] })

export const highlight = (code: string, lang?: string): ReactNode =>
  lang && lowlight.registered(lang) ? toJsxRuntime(lowlight.highlight(lang, code), { Fragment, jsx, jsxs }) : code

export default function CodeBlock({ code, lang, label }: { code: string; lang?: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  const body = useMemo(() => highlight(code, lang), [code, lang])
  const copy = () => {
    void navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => { setCopied(false) }, 1500) })
  }
  return (
    <figure className="code-block">
      {/* Прокручиваемый блок должен быть доступен с клавиатуры. */}
      <pre tabIndex={0} aria-label={label ?? 'Пример кода'}><code>{body}</code></pre>
      <button type="button" className="copy" onClick={copy}>{copied ? 'Скопировано' : 'Копировать'}</button>
    </figure>
  )
}

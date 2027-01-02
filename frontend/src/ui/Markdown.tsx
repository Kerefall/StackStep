import { isValidElement, type ComponentProps } from 'react'
import ReactMarkdown, { type Components } from 'react-markdown'
import { Link } from 'react-router'
import remarkGfm from 'remark-gfm'
import CodeBlock from './highlight'

// //host и /\host браузер считает адресом другого сайта.
export const Anchor = ({ href = '', children }: ComponentProps<'a'>) =>
  /^\/(?![/\\])/.test(href) ? <Link to={href}>{children}</Link>
    : href.startsWith('#') ? <a href={href}>{children}</a>
      : <a href={href} target="_blank" rel="noopener noreferrer">{children}</a>

const blocks: Components = {
  a: ({ href, children }) => <Anchor href={href}>{children}</Anchor>,
  h1: ({ children }) => <h2>{children}</h2>,
  pre: ({ children }) => {
    if (!isValidElement<{ className?: string; children?: unknown }>(children)) return <pre>{children}</pre>
    const { className, children: code } = children.props
    return <CodeBlock code={String(code ?? '').replace(/\n$/, '')} lang={/language-(\S+)/.exec(className ?? '')?.[1]} />
  },
  table: ({ children }) => <div className="table-scroll" tabIndex={0} role="region" aria-label="Таблица"><table>{children}</table></div>,
}
const inline: Components = { ...blocks, p: ({ children }) => <>{children}</> }
// Ссылкам из ответов модели доверять нельзя: показываем только их текст.
const untrusted: Components = { ...blocks, a: ({ children }) => <span>{children}</span> }
const plugins = [remarkGfm]

export function Markdown({ text, compact = false, plainLinks = false }: { text: string; compact?: boolean; plainLinks?: boolean }) {
  const body = <ReactMarkdown remarkPlugins={plugins} skipHtml disallowedElements={['img']} components={plainLinks ? untrusted : compact ? inline : blocks}>{text}</ReactMarkdown>
  return compact ? body : <div className="prose">{body}</div>
}

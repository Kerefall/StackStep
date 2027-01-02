import { Link } from 'react-router'

export default function NotFound() {
  return (
    <div className="page narrow">
      <title>Страница не найдена — StackStep</title>
      <meta name="robots" content="noindex" />
      <h1>Такой страницы нет</h1>
      <p>Проверьте адрес или начните со списка курсов.</p>
      <p className="actions"><Link to="/" className="button">Ко всем курсам</Link></p>
    </div>
  )
}

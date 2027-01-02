import { adminApi } from '../api'
import { useResource } from '../lib/resource'
import { LoadError, Loading } from '../ui/common'

export default function Stats() {
  const { data, error, loading, reload } = useResource('admin:stats', adminApi.stats)
  if (!data) return error ? <LoadError error={error} retry={reload} /> : <Loading />
  return (
    <>
      <h1>Обзор</h1>
      <dl className="facts">
        <div><dt>Пользователей</dt><dd>{data.users}</dd></div>
        <div><dt>Занимались за 7 дней</dt><dd>{data.activeUsers7d}</dd></div>
        <div><dt>Пройдено шагов</dt><dd>{data.completedSteps.toLocaleString('ru')}</dd></div>
      </dl>
      <h2>По курсам</h2>
      <div className="table-scroll" tabIndex={0} role="region" aria-label="Статистика по курсам">
        <table>
          <thead><tr><th>Курс</th><th>Учеников</th><th>Пройдено шагов</th></tr></thead>
          <tbody>{data.courses.map(c => <tr key={c.slug}><td>{c.title}</td><td data-number>{c.learners}</td><td data-number>{c.completedSteps}</td></tr>)}</tbody>
        </table>
      </div>
      <p className="muted">Гости, которые занимаются без аккаунта, здесь не видны.</p>
      <p><button type="button" className="button quiet" onClick={reload} disabled={loading}>Обновить</button></p>
    </>
  )
}

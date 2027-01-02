// Временная заглушка: замените файл целиком.
import type { WorkspaceProps } from '../types'

export default function Workspace({ code, onChange, disabled }: WorkspaceProps) {
  return <textarea aria-label="Команды" value={code} disabled={disabled} onChange={e => { onChange(e.target.value) }} />
}

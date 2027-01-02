// Временная заглушка: замените файл целиком, сохранив export const runner.
import { RunnerUnavailable, type Runner } from '../types'

const unavailable = () => Promise.reject(new RunnerUnavailable('Эта среда ещё не подключена.'))
export const runner: Runner = { load: unavailable, run: unavailable }

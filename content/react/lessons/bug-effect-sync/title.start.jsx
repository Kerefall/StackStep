import { useEffect } from "react"

export default function Page({ title }) {
  useEffect(() => {
    document.title = title + " — Блокнот"
  }, [])

  return <h1>{title}</h1>
}

export function Preview() {
  return <Page title="Заметки" />
}

import { useEffect, useState } from "react"

export default function Books({ loadBooks }) {
  const [books, setBooks] = useState([])

  useEffect(() => {
    async function load() {
      const data = await loadBooks()
      setBooks(data)
    }
    load()
  }, [loadBooks])

  return (
    <ul>
      {books.map(book => <li key={book}>{book}</li>)}
    </ul>
  )
}

const demo = async () => ["Идиот", "Обломов"]
export function Preview() {
  return <Books loadBooks={demo} />
}

import { useEffect, useState } from "react"

export default function Timer({ delay = 1000 }) {
  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const id = setInterval(() => setSeconds(seconds + 1), delay)
    return () => clearInterval(id)
  }, [])

  return <p>Прошло: {seconds}</p>
}

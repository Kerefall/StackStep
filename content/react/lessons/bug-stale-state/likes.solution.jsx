import { useState } from "react"

export default function Likes() {
  const [likes, setLikes] = useState(0)

  function addThree() {
    setLikes(current => current + 1)
    setLikes(current => current + 1)
    setLikes(current => current + 1)
  }

  return (
    <>
      <p>Отметок: {likes}</p>
      <button onClick={addThree}>+3</button>
    </>
  )
}

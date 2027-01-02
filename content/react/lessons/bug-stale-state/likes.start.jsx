import { useState } from "react"

export default function Likes() {
  const [likes, setLikes] = useState(0)

  function addThree() {
    setLikes(likes + 1)
    setLikes(likes + 1)
    setLikes(likes + 1)
  }

  return (
    <>
      <p>Отметок: {likes}</p>
      <button onClick={addThree}>+3</button>
    </>
  )
}

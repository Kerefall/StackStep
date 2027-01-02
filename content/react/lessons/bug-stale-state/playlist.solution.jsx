import { useState } from "react"

export default function Playlist() {
  const [songs, setSongs] = useState(["Вступление"])

  function addSong() {
    setSongs([...songs, "Песня " + songs.length])
  }

  return (
    <>
      <button onClick={addSong}>Добавить</button>
      <ul>
        {songs.map(song => <li key={song}>{song}</li>)}
      </ul>
    </>
  )
}

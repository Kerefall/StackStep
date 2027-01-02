import { useState } from "react"

export default function Playlist() {
  const [songs, setSongs] = useState(["Вступление"])

  function addSong() {
    songs.push("Песня " + songs.length)
    setSongs(songs)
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

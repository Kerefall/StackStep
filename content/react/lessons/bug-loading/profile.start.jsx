import { useEffect, useState } from "react"

export default function Profile({ id, loadUser }) {
  const [name, setName] = useState("…")

  useEffect(() => {
    loadUser(id).then(user => {
      setName(user.name)
    })
  }, [id, loadUser])

  return <p>Профиль: {name}</p>
}

const demo = async id => ({ name: "Пользователь " + id })
export function Preview() {
  return <Profile id={1} loadUser={demo} />
}

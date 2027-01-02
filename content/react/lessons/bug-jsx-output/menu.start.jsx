export default function Menu({ dishes }) {
  return (
    <ul>
      {dishes.map(dish => {
        <li key={dish.id}>{dish.name}</li>
      })}
    </ul>
  )
}

export function Preview() {
  return <Menu dishes={[{ id: 1, name: "Суп" }, { id: 2, name: "Плов" }]} />
}

export default function Rating({ onRate }) {
  return (
    <div>
      <button>Плохо</button>
      <button>Нормально</button>
      <button>Отлично</button>
    </div>
  );
}

export function Preview() {
  return <Rating onRate={(value) => console.log("Оценка", value)} />;
}
